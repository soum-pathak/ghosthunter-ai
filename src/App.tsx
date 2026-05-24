import { useState, useEffect } from 'react';
import { generateSeedData } from './services/seeder';
import { detectAnomalies, parseCSVRoster, isFuzzyMatch } from './services/ingestionEngine';
import { OverviewMetrics } from './components/Dashboard/OverviewMetrics';
import { LicenseGrid } from './components/Dashboard/LicenseGrid';
import { IngestionHub } from './components/Dashboard/IngestionHub';
import { AuditLogs } from './components/Dashboard/AuditLogs';
import type { Employee, SaaSLicense, GhostAlert, AuditLog } from './types/audit';
import { Ghost, Sparkles, Cpu, Award } from 'lucide-react';

export default function App() {
  // 1. Initialize State with 250 employees and licenses
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [licenses, setLicenses] = useState<SaaSLicense[]>([]);
  const [anomalies, setAnomalies] = useState<GhostAlert[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  // Initialize data on mount
  useEffect(() => {
    const { employees: initialEmployees, licenses: initialLicenses } = generateSeedData();
    
    // Inject three pre-anomaly active licenses for the CSV Ingestion simulation
    // This allows them to start as active/valid, and then turn into anomalies upon CSV upload!
    const extraEmployees: Employee[] = [
      {
        id: 'emp-sim-1',
        name: 'Johnathan Wick',
        email: 'j.wick@company.com',
        department: 'Operations',
        role: 'Security Specialist',
        status: 'Active',
        hireDate: '2023-01-10',
      },
      {
        id: 'emp-sim-2',
        name: 'Elena Rostova',
        email: 'elena.r@company.com',
        department: 'Marketing',
        role: 'SEO Analyst',
        status: 'Active',
        hireDate: '2023-05-15',
      },
      {
        id: 'emp-sim-3',
        name: 'Marcus Aurelius',
        email: 'marcus.a@company.com',
        department: 'Engineering',
        role: 'Principal Architect',
        status: 'Active',
        hireDate: '2022-09-01',
      }
    ];

    const extraLicenses: SaaSLicense[] = [
      {
        id: 'lic-sim-1',
        appName: 'Salesforce',
        costPerMonth: 150,
        assignedEmail: 'j.wick@company.com',
        lastActiveDays: 5,
        riskTier: 'low',
        category: 'Sales & CRM',
      },
      {
        id: 'lic-sim-2',
        appName: 'Slack',
        costPerMonth: 12,
        assignedEmail: 'elena.r@company.com',
        lastActiveDays: 2,
        riskTier: 'low',
        category: 'Collaboration & Chat',
      },
      {
        id: 'lic-sim-3',
        appName: 'GitHub Enterprise',
        costPerMonth: 45,
        assignedEmail: 'marcus.a@company.com',
        lastActiveDays: 1,
        riskTier: 'low',
        category: 'Development',
      }
    ];

    const fullEmployees = [...initialEmployees, ...extraEmployees];
    const fullLicenses = [...initialLicenses, ...extraLicenses];

    setEmployees(fullEmployees);
    setLicenses(fullLicenses);

    // Initial anomaly detection (will return exactly 18 anomalies)
    const initialAnomalies = detectAnomalies(fullEmployees, fullLicenses);
    setAnomalies(initialAnomalies);

    // Initialize Audit logs
    const initialLogs: AuditLog[] = [
      {
        id: 'log-1',
        timestamp: new Date(Date.now() - 60000).toLocaleTimeString(),
        level: 'secure',
        message: '[SECURE CONTEXT] Synced 253 employee vectors from Okta Directory Services.',
      },
      {
        id: 'log-2',
        timestamp: new Date(Date.now() - 45000).toLocaleTimeString(),
        level: 'info',
        message: '[SYSTEM] Loaded SaaS licensing profiles for 8 active corporate vendors.',
      },
      {
        id: 'log-3',
        timestamp: new Date(Date.now() - 30000).toLocaleTimeString(),
        level: 'warning',
        message: `[ALERT] Audit analysis complete: ${initialAnomalies.length} anomalous spend items flagged.`,
      },
    ];
    setLogs(initialLogs);
  }, []);

  // Recalculate anomalies whenever employees or licenses state changes
  useEffect(() => {
    if (employees.length > 0 && licenses.length > 0) {
      const activeAnomalies = detectAnomalies(employees, licenses);
      setAnomalies(activeAnomalies);
    }
  }, [employees, licenses]);

  // Add a new audit log
  const handleAddAuditLog = (level: AuditLog['level'], message: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toLocaleTimeString(),
      level,
      message,
    };
    setLogs((prev) => [...prev, newLog]);
  };

  // Clear logs action
  const handleClearLogs = () => {
    setLogs([
      {
        id: `log-clear-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        level: 'info',
        message: '[SYSTEM] Audit log console cleared by principal investigator.',
      },
    ]);
  };

  // Purge License action
  const handlePurgeLicense = (alertId: string, cost: number, name: string, app: string) => {
    // 1. Find the target license linked to this anomaly
    // Alert ID format can be 'alert-term-XXX', 'alert-idle-XXX', etc.
    const licenseId = alertId.replace(/alert-(term|idle|orphan|overlap|overlap-zoom|overlap-slack)-/, '');
    
    // 2. Filter out the purged license from our licenses list
    setLicenses((prev) => prev.filter((lic) => lic.id !== licenseId && lic.id !== alertId));

    // 3. Add to Audit logs
    handleAddAuditLog(
      'secure',
      `[SECURE CONTEXT] Purged ${app} seat for "${name}". Reclaimed $${cost}/month back to corporate budget.`
    );
  };

  // Synchronize directory employees from API or CSV sources
  const handleImportEmployees = (newEmployees: Employee[], sourceName: string) => {
    // 1. Calculate the fully updated employees array synchronously!
    const updatedEmployees = [...employees];
    newEmployees.forEach((newEmp) => {
      const existingIdx = updatedEmployees.findIndex(
        (e) => e.email.toLowerCase() === newEmp.email.toLowerCase()
      );
      if (existingIdx !== -1) {
        // Update existing employee status (e.g. from Active to Terminated)
        updatedEmployees[existingIdx] = { ...updatedEmployees[existingIdx], status: newEmp.status };
      } else {
        updatedEmployees.push(newEmp);
      }
    });

    // 2. Set the state with the fully updated employees array
    setEmployees(updatedEmployees);

    // 3. Tightly evaluate and detect anomalies using the unified active data structures (fully updated employees roster + existing licenses)
    const allAnomalies = detectAnomalies(updatedEmployees, licenses);
    
    // Completely flush/overwrite the previous anomalies state cleanly!
    setAnomalies(allAnomalies);

    // 4. Filter down to anomalies specifically triggered or associated with this newly uploaded roster
    const batchAnomalies = allAnomalies.filter((anomaly) =>
      newEmployees.some((newEmp) => {
        const empEmailPrefix = newEmp.email.split('@')[0].toLowerCase();
        const licenseEmailPrefix = anomaly.assignedEmail.split('@')[0].toLowerCase();
        const nameNormalized = newEmp.name.toLowerCase().replace(/\s+/g, '');
        const emailNormalized = licenseEmailPrefix.replace(/[^a-z0-9]/g, '');

        const isDirectEmailMatch = anomaly.assignedEmail.toLowerCase() === newEmp.email.toLowerCase();
        const isPrefixMatch = licenseEmailPrefix === empEmailPrefix || licenseEmailPrefix.includes(empEmailPrefix) || empEmailPrefix.includes(licenseEmailPrefix);
        
        // Ensure name segments (first name, last name) actually overlap with the license email to prevent false overlaps
        const nameParts = newEmp.name.toLowerCase().split(/\s+/);
        const hasNamePartsOverlap = nameParts.length > 0 && nameParts.some(part => part.length > 2 && licenseEmailPrefix.includes(part));
        
        const isNameFuzzyMatch = isFuzzyMatch(newEmp, anomaly.assignedEmail) && (
          emailNormalized.includes(nameNormalized) || 
          nameNormalized.includes(emailNormalized) ||
          hasNamePartsOverlap
        );

        return anomaly.employeeId === newEmp.id || isDirectEmailMatch || isPrefixMatch || isNameFuzzyMatch;
      })
    );

    // Dynamic console logging with exact file name and batch anomaly count
    handleAddAuditLog(
      'secure',
      `[SECURE CONTEXT] Synced roster: "${sourceName}" (${newEmployees.length} records). Uncovered exactly ${batchAnomalies.length} anomalies inside this specific data subset.`
    );
  };

  // Ingest manual CSV Roster
  const handleImportCSV = (csvText: string, fileName: string = 'Simulated Roster') => {
    const { newEmployees, logs: ingestionLogs } = parseCSVRoster(csvText);
    ingestionLogs.forEach((log) => handleAddAuditLog('info', log));
    handleImportEmployees(newEmployees, fileName);
  };

  // Compute stats
  const totalLeakage = anomalies.reduce((sum, a) => sum + a.monthlyCost, 0);
  const totalAudited = employees.length;

  return (
    <div className="min-h-screen bg-[#050507] text-[#eaeaea] flex flex-col font-sans select-none relative pb-10">
      {/* Background Decorative Ambient Glows */}
      <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[120px] animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] rounded-full bg-rose-500/5 blur-[120px] animate-pulse-glow pointer-events-none" />

      {/* Flagship Enterprise Navigation Shell */}
      <header className="border-b border-white/5 bg-neutral-950/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-2.5 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Ghost size={24} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-wider bg-gradient-to-r from-white via-neutral-200 to-neutral-500 bg-clip-text text-transparent uppercase">
                GhostHunter AI
              </span>
              <div className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase flex items-center gap-1.5 mt-0.5">
                <Cpu size={10} className="animate-spin-slow" />
                Enterprise Spend Sentinel
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/5 border border-white/5 px-4 py-2 text-xs font-semibold text-neutral-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              Okta Direct Sync Active
            </div>
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4.5 py-2 text-xs font-bold flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
              <Award size={14} />
              Enterprise Tier v4.2
            </div>
          </div>
        </div>
      </header>

      {/* Main Executive Body Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 mt-8 space-y-8">
        {/* Welcome Brief */}
        <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
              SaaS Audit Operations Center
              <Sparkles size={20} className="text-emerald-400" />
            </h1>
            <p className="text-neutral-400 text-sm mt-1">
              Autonomous machine-learning pipelines cross-referencing directories against licensing databases.
            </p>
          </div>
          <div className="text-xs font-mono text-neutral-500">
            SECURE SESSION // CURRENT TIME: {new Date().toLocaleDateString()}
          </div>
        </div>

        {/* Overview Metric Indicators */}
        <OverviewMetrics
          totalLeakage={totalLeakage}
          totalAudited={totalAudited}
          anomaliesCount={anomalies.length}
        />

        {/* Universal Roster & Connector Ingestion Center */}
        <IngestionHub
          onImportCSV={handleImportCSV}
          onImportEmployees={handleImportEmployees}
          onAddAuditLog={handleAddAuditLog}
        />

        {/* High-Fidelity Spend Leakage Grid */}
        <LicenseGrid
          anomalies={anomalies}
          onPurgeLicense={handlePurgeLicense}
        />

        {/* Real-time Audit Console Ledger */}
        <AuditLogs
          logs={logs}
          onClearLogs={handleClearLogs}
        />
      </main>
    </div>
  );
}
