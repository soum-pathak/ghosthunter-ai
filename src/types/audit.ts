export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  status: 'Active' | 'Terminated' | 'OnLeave';
  hireDate: string;
  terminationDate?: string;
}

export interface SaaSLicense {
  id: string;
  appName: 'Okta' | 'Google Workspace' | 'Slack' | 'Salesforce' | 'Figma' | 'GitHub Enterprise' | 'Zoom' | 'Microsoft Teams';
  costPerMonth: number;
  assignedEmail: string;
  lastActiveDays: number; // Days since last active login
  riskTier: 'low' | 'medium' | 'high';
  category: string;
}

export interface GhostAlert {
  id: string;
  employeeId?: string; // Optional if orphaned license
  employeeName: string; // "Orphaned Account" if orphaned
  appName: string;
  reason: string; // e.g. "Assigned to terminated employee", "Inactive > 90 days", "Dual-licensed zoom/teams", "Orphaned Account"
  monthlyCost: number;
  daysIdle: number;
  riskTier: 'low' | 'medium' | 'high';
  department: string;
  assignedEmail: string;
}

export interface IngestionProfile {
  id: string;
  name: string;
  status: 'Connected' | 'Disconnected' | 'Syncing';
  type: 'API' | 'File';
  lastSyncedAt: string;
  recordCount: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'alert' | 'secure';
  message: string;
}
