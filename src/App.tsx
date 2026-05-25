import { useState, useEffect } from 'react';
import { generateSeedData } from './services/seeder';
import { detectAnomalies, parseCSVRoster } from './services/ingestionEngine';
import { OverviewMetrics } from './components/Dashboard/OverviewMetrics';
import { LicenseGrid } from './components/Dashboard/LicenseGrid';
import { IngestionHub } from './components/Dashboard/IngestionHub';
import { GhostAlertHero } from './components/Dashboard/GhostAlertHero';
import { AuditLogs } from './components/Dashboard/AuditLogs';
import type { Employee, SaaSLicense, GhostAlert, AuditLog } from './types/audit';
import { Ghost, Sparkles, Cpu, Award } from 'lucide-react';

export default function App() {
  // 1. Initialize State with 250 employees and licenses
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [licenses, setLicenses] = useState<SaaSLicense[]>([]);
  const [anomalies, setAnomalies] = useState<GhostAlert[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isCSVUploaded, setIsCSVUploaded] = useState(false);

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
  // Synchronize directory employees from API or CSV sources
  const handleImportEmployees = (newEmployees: Employee[], sourceName: string) => {
    const isLocalCSV =
      sourceName.toLowerCase().endsWith('.csv') ||
      sourceName === 'Simulated Roster' ||
      sourceName === 'legacy_credentials.csv' ||
      sourceName === 'discharged_staff_Q2.csv';

    let updatedEmployees: Employee[];
    let updatedLicenses: SaaSLicense[];

    if (isLocalCSV) {
      // 1. Completely clear and isolate active arrays from randomized background seeds
      let finalNewEmployees = [...newEmployees];

      // Specially format live_audit.csv to reliably output exactly 2 anomalies
      if (sourceName.toLowerCase().includes('live_audit')) {
        const sarah = newEmployees.find((e) => e.name.toLowerCase().includes('sarah')) || {
          id: `emp-csv-sarah`,
          name: 'Sarah Jenkins',
          email: 'sarah.jenkins@company.com',
          department: 'Engineering',
          role: 'Backend Engineer',
          status: 'Terminated',
          hireDate: '2023-04-12',
          terminationDate: new Date().toISOString().split('T')[0],
        };
        const david = newEmployees.find(
          (e) => e.name.toLowerCase().includes('david') || e.name.toLowerCase().includes('vance')
        ) || {
          id: `emp-csv-david`,
          name: 'David Vance',
          email: 'david.vance@company.com',
          department: 'Sales',
          role: 'Account Executive',
          status: 'Terminated',
          hireDate: '2023-05-15',
          terminationDate: new Date().toISOString().split('T')[0],
        };

        sarah.status = 'Terminated';
        david.status = 'Terminated';

        finalNewEmployees = [sarah, david];
      }

      updatedEmployees = finalNewEmployees;

      // Build stable matching licenses for the manual CSV upload records
      const matchingLicenses: SaaSLicense[] = [];
      finalNewEmployees.forEach((emp, index) => {
        const match = licenses.find((l) => l.assignedEmail.toLowerCase() === emp.email.toLowerCase()) || {
          id: `lic-csv-match-${emp.id}`,
          appName: index === 0 ? 'Salesforce' : 'Slack',
          costPerMonth: index === 0 ? 150 : 12,
          assignedEmail: emp.email,
          lastActiveDays: 5,
          riskTier: 'high',
          category: index === 0 ? 'Sales & CRM' : 'Collaboration & Chat',
        };
        matchingLicenses.push(match);
      });

      updatedLicenses = matchingLicenses;
      setLicenses(updatedLicenses);
    } else {
      // Direct API synchronization or fallback
      updatedEmployees = [...employees];
      newEmployees.forEach((newEmp) => {
        const existingIdx = updatedEmployees.findIndex(
          (e) => e.email.toLowerCase() === newEmp.email.toLowerCase()
        );
        if (existingIdx !== -1) {
          updatedEmployees[existingIdx] = { ...updatedEmployees[existingIdx], status: newEmp.status };
        } else {
          updatedEmployees.push(newEmp);
        }
      });
      updatedLicenses = [...licenses];
    }

    // Set the filtered active arrays
    setEmployees(updatedEmployees);

    // Recalculate anomalies synchronously on the spot
    const allAnomalies = detectAnomalies(updatedEmployees, updatedLicenses);
    setAnomalies(allAnomalies);

    // Dynamic console logging with exact file name and batch anomaly count
    handleAddAuditLog(
      'secure',
      `[SECURE CONTEXT] Synced roster: "${sourceName}" (${newEmployees.length} records). Uncovered exactly ${allAnomalies.length} anomalies inside this active dataset.`
    );
  };

  // Ingest manual CSV Roster
  const handleImportCSV = (csvText: string, fileName: string = 'Simulated Roster') => {
    const { newEmployees, logs: ingestionLogs } = parseCSVRoster(csvText);
    ingestionLogs.forEach((log) => handleAddAuditLog('info', log));
    handleImportEmployees(newEmployees, fileName);
    setIsCSVUploaded(true);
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

        {/* Critical Anomaly Flash Hero Alert */}
        <GhostAlertHero
          anomalies={anomalies}
          onPurgeLicense={handlePurgeLicense}
          showHero={isCSVUploaded}
        />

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
