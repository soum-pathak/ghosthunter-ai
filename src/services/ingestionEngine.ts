import type { Employee, SaaSLicense, GhostAlert } from '../types/audit';

/**
 * Normalizes strings by lowercasing and removing non-alphanumeric characters.
 */
export function normalizeString(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Computes a similarity score between 0 and 1 for two strings.
 * Implementation of Jaro-Winkler style character alignment and prefix checks.
 */
export function calculateFuzzyScore(s1: string, s2: string): number {
  const norm1 = normalizeString(s1);
  const norm2 = normalizeString(s2);

  if (norm1 === norm2) return 1.0;
  if (norm1.length === 0 || norm2.length === 0) return 0.0;

  // Check if one contains another
  if (norm1.includes(norm2) || norm2.includes(norm1)) {
    const minLen = Math.min(norm1.length, norm2.length);
    const maxLen = Math.max(norm1.length, norm2.length);
    return 0.7 + 0.3 * (minLen / maxLen);
  }

  // Simple character overlap metric
  let matchCount = 0;
  const set2 = new Set(norm2.split(''));
  for (const char of norm1) {
    if (set2.has(char)) {
      matchCount++;
    }
  }

  const score = (2 * matchCount) / (norm1.length + norm2.length);
  return Math.min(score, 1.0);
}

/**
 * Checks if a license email fuzzy-matches an employee's name or email.
 * This handles patterns like:
 * - "Sarah Jenkins" vs "sarah.j@company.com"
 * - "Sarah Jenkins" vs "s.jenkins@company.com"
 * - "Sarah Jenkins" vs "sarah.jenkins@company.com"
 */
export function isFuzzyMatch(employee: Employee, licenseEmail: string): boolean {
  const emailPrefix = licenseEmail.split('@')[0].toLowerCase();
  const empEmailPrefix = employee.email.split('@')[0].toLowerCase();

  // Direct email match
  if (emailPrefix === empEmailPrefix) return true;

  const fullName = employee.name.toLowerCase();
  const nameParts = fullName.split(/\s+/);
  
  if (nameParts.length < 2) {
    return calculateFuzzyScore(fullName, emailPrefix) > 0.85;
  }

  const firstName = nameParts[0];
  const lastName = nameParts[nameParts.length - 1];
  const firstInitial = firstName.charAt(0);
  const lastInitial = lastName.charAt(0);

  // Check patterns:
  // 1. "sarah.j" (firstName + '.' + lastInitial)
  const pattern1 = `${firstName}.${lastInitial}`;
  // 2. "s.jenkins" (firstInitial + '.' + lastName)
  const pattern2 = `${firstInitial}.${lastName}`;
  // 3. "sarahj"
  const pattern3 = `${firstName}${lastInitial}`;
  // 4. "sjenkins"
  const pattern4 = `${firstInitial}${lastName}`;
  // 5. "sarah.jenkins"
  const pattern5 = `${firstName}.${lastName}`;

  if (
    emailPrefix === pattern1 ||
    emailPrefix === pattern2 ||
    emailPrefix === pattern3 ||
    emailPrefix === pattern4 ||
    emailPrefix === pattern5
  ) {
    return true;
  }

  // Fallback to fuzzy similarity score
  const score = calculateFuzzyScore(fullName, emailPrefix);
  return score > 0.82;
}

/**
 * Maps licenses to employees and detects spend leakage anomalies.
 */
export function detectAnomalies(employees: Employee[], licenses: SaaSLicense[]): GhostAlert[] {
  const alerts: GhostAlert[] = [];
  const matchedLicenseIds = new Set<string>();

  // Helper to find employee for a license
  const findEmployeeForLicense = (license: SaaSLicense): Employee | undefined => {
    // 1. Precise match
    let match = employees.find(
      (e) => e.email.toLowerCase() === license.assignedEmail.toLowerCase()
    );
    if (match) return match;

    // 2. Fuzzy match
    match = employees.find((e) => isFuzzyMatch(e, license.assignedEmail));
    return match;
  };

  // Group licenses by matched employee to check for duplicates / dual-licensing overlaps
  const employeeLicensesMap = new Map<string, SaaSLicense[]>();

  for (const license of licenses) {
    const employee = findEmployeeForLicense(license);

    if (employee) {
      matchedLicenseIds.add(license.id);
      
      // Keep track of licenses per employee
      const list = employeeLicensesMap.get(employee.id) || [];
      list.push(license);
      employeeLicensesMap.set(employee.id, list);

      // Anomaly Type 1: Assigned to Terminated or OnLeave employee
      if (employee.status === 'Terminated') {
        alerts.push({
          id: `alert-term-${license.id}`,
          employeeId: employee.id,
          employeeName: employee.name,
          appName: license.appName,
          reason: 'Assigned to Terminated employee (Offboarding leak)',
          monthlyCost: license.costPerMonth,
          daysIdle: license.lastActiveDays,
          riskTier: 'high',
          department: employee.department,
          assignedEmail: license.assignedEmail,
        });
      } else if (employee.status === 'OnLeave' && license.lastActiveDays > 30) {
        alerts.push({
          id: `alert-leave-${license.id}`,
          employeeId: employee.id,
          employeeName: employee.name,
          appName: license.appName,
          reason: 'Inactive seat on employee On-Leave',
          monthlyCost: license.costPerMonth,
          daysIdle: license.lastActiveDays,
          riskTier: 'medium',
          department: employee.department,
          assignedEmail: license.assignedEmail,
        });
      }
      // Anomaly Type 2: License idle for > 60 days (excluding those already flagged under terminated)
      else if (license.lastActiveDays >= 60 && employee.status === 'Active') {
        alerts.push({
          id: `alert-idle-${license.id}`,
          employeeId: employee.id,
          employeeName: employee.name,
          appName: license.appName,
          reason: `License completely idle for ${license.lastActiveDays} days`,
          monthlyCost: license.costPerMonth,
          daysIdle: license.lastActiveDays,
          riskTier: license.lastActiveDays >= 90 ? 'high' : 'medium',
          department: employee.department,
          assignedEmail: license.assignedEmail,
        });
      }
    } else {
      // Anomaly Type 3: Orphaned License (No fuzzy matched employee)
      alerts.push({
        id: `alert-orphan-${license.id}`,
        employeeName: 'Orphaned Account',
        appName: license.appName,
        reason: 'Orphaned seat - no corresponding employee record',
        monthlyCost: license.costPerMonth,
        daysIdle: license.lastActiveDays,
        riskTier: 'high',
        department: 'Orphaned',
        assignedEmail: license.assignedEmail,
      });
    }
  }

  // Anomaly Type 4: Dual-Licensed redundancy overlaps (e.g. holding both Zoom and MS Teams premium seats)
  for (const [employeeId, empLicenses] of employeeLicensesMap.entries()) {
    const employee = employees.find((e) => e.id === employeeId)!;
    
    const holdsZoom = empLicenses.some((l) => l.appName === 'Zoom');
    const holdsTeams = empLicenses.some((l) => l.appName === 'Microsoft Teams');
    
    if (holdsZoom && holdsTeams) {
      // Flag the Zoom license (or the cheaper/more idle one) as overlapping anomaly
      const zoomLicense = empLicenses.find((l) => l.appName === 'Zoom')!;
      // Check if not already alerted
      const alreadyAlerted = alerts.some((a) => a.employeeId === employeeId && a.appName === 'Zoom');
      if (!alreadyAlerted) {
        alerts.push({
          id: `alert-overlap-zoom-${zoomLicense.id}`,
          employeeId: employee.id,
          employeeName: employee.name,
          appName: 'Zoom',
          reason: 'Active on redundant vector (Zoom + Teams overlap)',
          monthlyCost: zoomLicense.costPerMonth,
          daysIdle: zoomLicense.lastActiveDays,
          riskTier: 'medium',
          department: employee.department,
          assignedEmail: zoomLicense.assignedEmail,
        });
      }
    }

    const holdsSlack = empLicenses.some((l) => l.appName === 'Slack');
    const holdsTeamsChat = empLicenses.some((l) => l.appName === 'Microsoft Teams');
    if (holdsSlack && holdsTeamsChat && empLicenses.length > 2) {
      const slackLicense = empLicenses.find((l) => l.appName === 'Slack')!;
      const alreadyAlerted = alerts.some((a) => a.employeeId === employeeId && a.appName === 'Slack');
      if (!alreadyAlerted) {
        alerts.push({
          id: `alert-overlap-slack-${slackLicense.id}`,
          employeeId: employee.id,
          employeeName: employee.name,
          appName: 'Slack',
          reason: 'Communication redundancy (Slack + MS Teams)',
          monthlyCost: slackLicense.costPerMonth,
          daysIdle: slackLicense.lastActiveDays,
          riskTier: 'low',
          department: employee.department,
          assignedEmail: slackLicense.assignedEmail,
        });
      }
    }
  }

  return alerts;
}

/**
 * Parses raw CSV rosters, normalizes rows, and appends newly ingested records
 */
export function parseCSVRoster(csvText: string): { newEmployees: Employee[]; logs: string[] } {
  const lines = csvText.split('\n');
  const newEmployees: Employee[] = [];
  const logs: string[] = [];
  
  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const parts = line.split(',').map((p) => p.trim());
    if (parts.some((p) => ['name', 'email', 'department'].includes(p.toLowerCase()))) {
      headerIndex = i;
      break;
    }
  }

  const dataStartIndex = headerIndex === -1 ? 0 : headerIndex + 1;
  let parsedCount = 0;

  for (let i = dataStartIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.split(',').map((p) => p.trim());
    if (parts.length < 3) continue;

    // Expected format: Name, Email, Department, Role, Status
    const name = parts[0];
    const email = parts[1];
    const department = parts[2];
    const role = parts[3] || 'Consultant';
    const statusVal = parts[4] || 'Active';
    
    let status: 'Active' | 'Terminated' | 'OnLeave' = 'Active';
    if (['terminated', 'term', 'inactive'].includes(statusVal.toLowerCase())) {
      status = 'Terminated';
    } else if (['onleave', 'leave', 'on-leave'].includes(statusVal.toLowerCase())) {
      status = 'OnLeave';
    }

    const randomId = `emp-csv-${Math.floor(Math.random() * 100000)}`;
    newEmployees.push({
      id: randomId,
      name,
      email,
      department,
      role,
      status,
      hireDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      terminationDate: status === 'Terminated' ? new Date().toISOString().split('T')[0] : undefined,
    });
    parsedCount++;
  }

  logs.push(`[INGESTION] Processed raw text roster and successfully mapped ${parsedCount} employee vectors.`);
  return { newEmployees, logs };
}
