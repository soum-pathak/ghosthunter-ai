import type { Employee, SaaSLicense } from '../types/audit';

// List of departments, roles, and SaaS tools for generator
const DEPARTMENTS = ['Engineering', 'Sales', 'Marketing', 'Product', 'HR', 'Finance', 'Operations'];
const ROLES: Record<string, string[]> = {
  Engineering: ['Frontend Engineer', 'Backend Engineer', 'DevOps Specialist', 'QA Lead', 'Engineering Manager'],
  Sales: ['Account Executive', 'Business Development Rep', 'Sales Manager', 'Solutions Engineer'],
  Marketing: ['Growth Marketer', 'Content Writer', 'SEO Analyst', 'Creative Director', 'Social Media Mgr'],
  Product: ['Product Manager', 'UX Designer', 'UI Designer', 'Product Owner'],
  HR: ['HR Generalist', 'Recruiter', 'HR Manager', 'People Ops Coordinator'],
  Finance: ['Financial Analyst', 'Controller', 'Accountant'],
  Operations: ['Operations Associate', 'Facilities Specialist', 'IT Administrator'],
};

const APPS: Array<{
  name: SaaSLicense['appName'];
  cost: number;
  category: string;
}> = [
  { name: 'Okta', cost: 25, category: 'Identity & Security' },
  { name: 'Google Workspace', cost: 18, category: 'Productivity & Office' },
  { name: 'Slack', cost: 12, category: 'Collaboration & Chat' },
  { name: 'Salesforce', cost: 150, category: 'Sales & CRM' },
  { name: 'Figma', cost: 45, category: 'Design & UX' },
  { name: 'GitHub Enterprise', cost: 45, category: 'Development' },
  { name: 'Zoom', cost: 20, category: 'Video Conference' },
  { name: 'Microsoft Teams', cost: 15, category: 'Collaboration & Chat' },
];

const FIRST_NAMES = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Jamie', 'Robin', 'Pat', 'Chris', 'Dana',
  'John', 'Mary', 'William', 'James', 'Patricia', 'Robert', 'Linda', 'Michael', 'Elizabeth', 'David',
  'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher',
  'Nancy', 'Matthew', 'Lisa', 'Daniel', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald',
  'Ashley', 'Steven', 'Kimberly', 'Andrew', 'Emily', 'Paul', 'Donna', 'Joshua', 'Michelle', 'Kenneth'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

export function generateSeedData(): { employees: Employee[]; licenses: SaaSLicense[] } {
  const employees: Employee[] = [];
  const licenses: SaaSLicense[] = [];

  // --- CATEGORY A: 6 Terminated employees with lingering licenses ---
  const terminatedAnomalies: Array<{ name: string; dept: string; role: string; app: SaaSLicense['appName']; cost: number; idle: number }> = [
    { name: 'Sarah Jenkins', dept: 'Engineering', role: 'Backend Engineer', app: 'Salesforce', cost: 150, idle: 30 },
    { name: 'David Miller', dept: 'Sales', role: 'Account Executive', app: 'Okta', cost: 25, idle: 15 },
    { name: 'Jessica Taylor', dept: 'Marketing', role: 'Growth Marketer', app: 'Slack', cost: 12, idle: 45 },
    { name: 'Michael Chen', dept: 'Engineering', role: 'DevOps Specialist', app: 'GitHub Enterprise', cost: 45, idle: 60 },
    { name: 'Amanda Ross', dept: 'Sales', role: 'Business Development Rep', app: 'Salesforce', cost: 150, idle: 20 },
    { name: 'Kevin Patel', dept: 'Operations', role: 'IT Administrator', app: 'Zoom', cost: 20, idle: 90 },
  ];

  terminatedAnomalies.forEach((ta, idx) => {
    const id = `emp-term-${idx + 1}`;
    const email = `${ta.name.toLowerCase().replace(/\s+/g, '.')}@company.com`;
    employees.push({
      id,
      name: ta.name,
      email,
      department: ta.dept,
      role: ta.role,
      status: 'Terminated',
      hireDate: '2023-04-12',
      terminationDate: new Date(Date.now() - ta.idle * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    licenses.push({
      id: `lic-term-${idx + 1}`,
      appName: ta.app,
      costPerMonth: ta.cost,
      assignedEmail: email,
      lastActiveDays: ta.idle,
      riskTier: 'high',
      category: APPS.find((a) => a.name === ta.app)?.category || 'General',
    });
  });

  // --- CATEGORY B: 6 Active employees with idle licenses (Idle > 60/90 days) ---
  const idleAnomalies: Array<{ name: string; dept: string; role: string; app: SaaSLicense['appName']; cost: number; idle: number }> = [
    { name: 'Robert Vance', dept: 'Engineering', role: 'Frontend Engineer', app: 'Figma', cost: 45, idle: 120 },
    { name: 'Emily Watson', dept: 'Marketing', role: 'Creative Director', app: 'Salesforce', cost: 150, idle: 95 },
    { name: 'Daniel Kim', dept: 'Sales', role: 'Solutions Engineer', app: 'Zoom', cost: 20, idle: 75 },
    { name: 'Lisa Green', dept: 'HR', role: 'HR Manager', app: 'Google Workspace', cost: 18, idle: 110 },
    { name: 'Brian O\'Connor', dept: 'Operations', role: 'Facilities Specialist', app: 'Slack', cost: 12, idle: 65 },
    { name: 'Sophia Martinez', dept: 'Product', role: 'UX Designer', app: 'Figma', cost: 45, idle: 100 },
  ];

  idleAnomalies.forEach((ia, idx) => {
    const id = `emp-idle-${idx + 1}`;
    const email = `${ia.name.toLowerCase().replace(/\s+/g, '.')}@company.com`;
    employees.push({
      id,
      name: ia.name,
      email,
      department: ia.dept,
      role: ia.role,
      status: 'Active',
      hireDate: '2022-01-15',
    });

    licenses.push({
      id: `lic-idle-${idx + 1}`,
      appName: ia.app,
      costPerMonth: ia.cost,
      assignedEmail: email,
      lastActiveDays: ia.idle,
      riskTier: ia.idle >= 90 ? 'high' : 'medium',
      category: APPS.find((a) => a.name === ia.app)?.category || 'General',
    });
  });

  // --- CATEGORY C: 3 Redundant / Overlapping Licenses ---
  // 1. James Carter -> Holds Zoom Pro ($20) and MS Teams ($15)
  const jcId = 'emp-overlap-1';
  employees.push({
    id: jcId,
    name: 'James Carter',
    email: 'james.carter@company.com',
    department: 'Sales',
    role: 'Account Executive',
    status: 'Active',
    hireDate: '2024-05-10',
  });
  licenses.push(
    {
      id: 'lic-overlap-1a',
      appName: 'Zoom',
      costPerMonth: 20,
      assignedEmail: 'james.carter@company.com',
      lastActiveDays: 2,
      riskTier: 'medium',
      category: 'Video Conference',
    },
    {
      id: 'lic-overlap-1b',
      appName: 'Microsoft Teams',
      costPerMonth: 15,
      assignedEmail: 'james.carter@company.com',
      lastActiveDays: 1,
      riskTier: 'low',
      category: 'Collaboration & Chat',
    }
  );

  // 2. Laura Bennett -> Slack ($12) and MS Teams ($15)
  const lbId = 'emp-overlap-2';
  employees.push({
    id: lbId,
    name: 'Laura Bennett',
    email: 'laura.bennett@company.com',
    department: 'Engineering',
    role: 'Frontend Engineer',
    status: 'Active',
    hireDate: '2023-11-20',
  });
  licenses.push(
    {
      id: 'lic-overlap-2a',
      appName: 'Slack',
      costPerMonth: 12,
      assignedEmail: 'laura.bennett@company.com',
      lastActiveDays: 0,
      riskTier: 'medium',
      category: 'Collaboration & Chat',
    },
    {
      id: 'lic-overlap-2b',
      appName: 'Microsoft Teams',
      costPerMonth: 15,
      assignedEmail: 'laura.bennett@company.com',
      lastActiveDays: 4,
      riskTier: 'low',
      category: 'Collaboration & Chat',
    }
  );

  // 3. Thomas Wright -> Duplicate Figma seats
  const twId = 'emp-overlap-3';
  employees.push({
    id: twId,
    name: 'Thomas Wright',
    email: 'thomas.wright@company.com',
    department: 'Marketing',
    role: 'SEO Analyst',
    status: 'Active',
    hireDate: '2024-02-01',
  });
  licenses.push(
    {
      id: 'lic-overlap-3a',
      appName: 'Figma',
      costPerMonth: 45,
      assignedEmail: 'thomas.w@company.com', // Fuzzy matched
      lastActiveDays: 3,
      riskTier: 'medium',
      category: 'Design & UX',
    },
    {
      id: 'lic-overlap-3b',
      appName: 'Figma',
      costPerMonth: 45,
      assignedEmail: 'thomas.wright@company.com', // Direct matched
      lastActiveDays: 5,
      riskTier: 'medium',
      category: 'Design & UX',
    }
  );

  // --- CATEGORY D: 3 Orphaned Licenses ---
  licenses.push(
    {
      id: 'lic-orphan-1',
      appName: 'GitHub Enterprise',
      costPerMonth: 45,
      assignedEmail: 'former.dev@company.com',
      lastActiveDays: 130,
      riskTier: 'high',
      category: 'Development',
    },
    {
      id: 'lic-orphan-2',
      appName: 'Salesforce',
      costPerMonth: 150,
      assignedEmail: 'billing-service@company.com',
      lastActiveDays: 85,
      riskTier: 'high',
      category: 'Sales & CRM',
    },
    {
      id: 'lic-orphan-3',
      appName: 'Okta',
      costPerMonth: 25,
      assignedEmail: 'temp-contractor-9@company.com',
      lastActiveDays: 60,
      riskTier: 'high',
      category: 'Identity & Security',
    }
  );

  // Now, procedurally generate the remaining active employees to reach a total of 250.
  // We have added: 6 (term) + 6 (idle) + 3 (overlap) = 15 employees.
  // We need 235 more employees.
  const nameSet = new Set<string>();
  // Include existing names to prevent duplicates
  employees.forEach(e => nameSet.add(e.name));

  while (employees.length < 250) {
    const fIdx = Math.floor(Math.random() * FIRST_NAMES.length);
    const lIdx = Math.floor(Math.random() * LAST_NAMES.length);
    const name = `${FIRST_NAMES[fIdx]} ${LAST_NAMES[lIdx]}`;

    if (nameSet.has(name)) continue;
    nameSet.add(name);

    const department = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
    const rolesList = ROLES[department];
    const role = rolesList[Math.floor(Math.random() * rolesList.length)];
    const email = `${name.toLowerCase().replace(/\s+/g, '.')}@company.com`;
    const hireDate = new Date(Date.now() - Math.floor(Math.random() * 800) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const empObj: Employee = {
      id: `emp-gen-${employees.length + 1}`,
      name,
      email,
      department,
      role,
      status: Math.random() > 0.05 ? 'Active' : 'OnLeave', // 5% chance of being On-Leave
      hireDate,
    };

    employees.push(empObj);

    // Give each normal employee a 75% chance of having 1-3 active licenses (fully legitimate, active, low lastActiveDays)
    if (Math.random() < 0.75) {
      const numLicenses = Math.floor(Math.random() * 3) + 1; // 1 to 3 licenses
      const shuffledApps = [...APPS].sort(() => 0.5 - Math.random());
      
      for (let i = 0; i < numLicenses; i++) {
        const app = shuffledApps[i];
        licenses.push({
          id: `lic-gen-${licenses.length + 1}`,
          appName: app.name,
          costPerMonth: app.cost,
          assignedEmail: email,
          lastActiveDays: Math.floor(Math.random() * 12), // Active within last 12 days
          riskTier: 'low',
          category: app.category,
        });
      }
    }
  }

  return { employees, licenses };
}

/**
 * Procedural trend generator for the spend leakage AreaChart.
 * Simulates a historical view of spend leaks over the past 12 months.
 */
export function generateLeakageTrends() {
  // Leakage started high and goes down over time as audits are executed
  const trend = [
    { month: 'Jun', totalLeakage: 8200, recovered: 400 },
    { month: 'Jul', totalLeakage: 7900, recovered: 800 },
    { month: 'Aug', totalLeakage: 8100, recovered: 1200 },
    { month: 'Sep', totalLeakage: 7400, recovered: 1900 },
    { month: 'Oct', totalLeakage: 6900, recovered: 2500 },
    { month: 'Nov', totalLeakage: 5800, recovered: 3400 },
    { month: 'Dec', totalLeakage: 5900, recovered: 3900 },
    { month: 'Jan', totalLeakage: 5400, recovered: 4500 },
    { month: 'Feb', totalLeakage: 4800, recovered: 5100 },
    { month: 'Mar', totalLeakage: 4100, recovered: 5800 },
    { month: 'Apr', totalLeakage: 3300, recovered: 6400 },
    { month: 'May', totalLeakage: 2650, recovered: 7200 }, // Current month
  ];
  return trend;
}
