import React, { useState } from 'react';
import { Upload, RefreshCw, CheckCircle, Wifi, WifiOff } from 'lucide-react';
import type { Employee } from '../../types/audit';
import { initiateOAuthFlow } from '../../services/apiConnector';

interface IngestionHubProps {
  onImportCSV: (csvText: string, fileName: string) => void;
  onImportEmployees: (employees: Employee[], sourceName: string) => void;
  onAddAuditLog: (level: 'info' | 'warning' | 'alert' | 'secure', msg: string) => void;
}

interface Connector {
  id: string;
  name: string;
  category: string;
  status: 'Connected' | 'Disconnected' | 'Syncing';
  records: number;
}

export const IngestionHub: React.FC<IngestionHubProps> = ({ onImportCSV, onImportEmployees, onAddAuditLog }) => {
  const [dragActive, setDragActive] = useState(false);
  const [connectors, setConnectors] = useState<Connector[]>([
    { id: 'okta', name: 'Okta Identity Cloud', category: 'IAM & SSO', status: 'Connected', records: 250 },
    { id: 'gsuite', name: 'Google Workspace', category: 'Productivity', status: 'Connected', records: 250 },
    { id: 'slack', name: 'Slack Enterprise Grid', category: 'Collaboration', status: 'Connected', records: 184 },
    { id: 'salesforce', name: 'Salesforce CRM', category: 'Sales & Marketing', status: 'Connected', records: 48 },
    { id: 'ad', name: 'Active Directory', category: 'Directory Services', status: 'Disconnected', records: 0 },
  ]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Simulate file dropping with mock CSV templates
  const triggerSimulation = (templateType: 'terminated' | 'orphaned') => {
    let csvText = '';
    let fileName = '';
    if (templateType === 'terminated') {
      csvText = `
Name,Email,Department,Role,Status
Johnathan Wick,j.wick@company.com,Operations,Security Specialist,Terminated
Elena Rostova,elena.r@company.com,Marketing,SEO Analyst,Terminated
Marcus Aurelius,marcus.a@company.com,Engineering,Principal Architect,Terminated
      `.trim();
      fileName = 'discharged_staff_Q2.csv';
      onAddAuditLog('warning', '[INGESTION] Mock roster file dropped: discharged_staff_Q2.csv');
    } else {
      csvText = `
Name,Email,Department,Role,Status
Simulated Orphan,former.dev@company.com,Development,Lead Programmer,Terminated
Simulated Orphan 2,billing-service@company.com,Sales,Account Manager,Terminated
      `.trim();
      fileName = 'legacy_credentials.csv';
      onAddAuditLog('warning', '[INGESTION] Mock credentials file dropped: legacy_credentials.csv');
    }

    onImportCSV(csvText, fileName);
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      onAddAuditLog('warning', `[INGESTION] Local file loaded: ${file.name}`);
      onImportCSV(text, file.name);
    };
    reader.onerror = () => {
      onAddAuditLog('alert', `[INGESTION] Error reading file: ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const toggleConnector = (id: string) => {
    setConnectors((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const isConnecting = c.status === 'Disconnected';
          if (isConnecting) {
            // Trigger actual OAuth2 popup flows for Okta or Google Workspace
            if (id === 'okta' || id === 'gsuite') {
              const provider = id === 'okta' ? 'okta' : 'google';
              onAddAuditLog('info', `[SECURE CONTEXT] Spawning secure ${c.name} OAuth2 popup authorization screen...`);
              
              setTimeout(() => {
                initiateOAuthFlow(
                  provider,
                  (token, syncedEmployees) => {
                    setConnectors((current) =>
                      current.map((conn) =>
                        conn.id === id
                          ? { ...conn, status: 'Connected', records: syncedEmployees.length }
                          : conn
                      )
                    );
                    onAddAuditLog('secure', `[SECURE CONTEXT] OAuth2 Handshake verified with access token ${token.substring(0, 18)}...`);
                    onImportEmployees(syncedEmployees, c.name);
                  },
                  () => {
                    setConnectors((current) =>
                      current.map((conn) =>
                        conn.id === id ? { ...conn, status: 'Disconnected' } : conn
                      )
                    );
                    onAddAuditLog('warning', `[SYSTEM] OAuth2 connection cancelled by user for ${c.name}.`);
                  }
                );
              }, 100);

              return { ...c, status: 'Syncing' };
            } else {
              // Fallback for simulated connectors (AD, Slack, etc.)
              onAddAuditLog('info', `[SECURE CONTEXT] Establishing API handshake with ${c.name}...`);
              setTimeout(() => {
                setConnectors((current) =>
                  current.map((conn) =>
                    conn.id === id
                      ? { ...conn, status: 'Connected', records: Math.floor(Math.random() * 200) + 50 }
                      : conn
                  )
                );
                onAddAuditLog('secure', `[SECURE CONTEXT] Successfully synchronized records from ${c.name}.`);
              }, 1200);
              return { ...c, status: 'Syncing' };
            }
          } else {
            onAddAuditLog('warning', `[SYSTEM] Revoked direct API token for ${c.name}.`);
            return { ...c, status: 'Disconnected', records: 0 };
          }
        }
        return c;
      })
    );
  };

  const forceSyncAll = () => {
    onAddAuditLog('info', '[SYSTEM] Orchestrating mass-synchronization across all connected SaaS vectors...');
    setConnectors((prev) =>
      prev.map((c) => {
        if (c.status === 'Connected') {
          setTimeout(() => {
            onAddAuditLog('secure', `[SECURE CONTEXT] API Handshake refreshed for ${c.name}. Mapped ${c.records} records.`);
          }, 800 + Math.random() * 800);
          return { ...c, status: 'Syncing' };
        }
        return c;
      })
    );

    setTimeout(() => {
      setConnectors((prev) =>
        prev.map((c) => (c.status === 'Syncing' ? { ...c, status: 'Connected' } : c))
      );
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* File Ingestion Zone */}
      <div className="rounded-2xl border border-white/5 bg-neutral-900/40 p-6 backdrop-blur-xl flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Manual Roster Ingestion</h3>
          <p className="text-sm text-neutral-400 mb-4">
            Upload offline corporate registries to reconcile orphaned software seats and catch unlinked licenses.
          </p>
        </div>

        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload')?.click()}
          className={`flex-1 flex flex-col items-center justify-center border border-dashed rounded-xl p-8 cursor-pointer transition-all duration-300 ${
            dragActive
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold'
              : 'border-white/10 bg-neutral-950/20 hover:border-white/20'
          }`}
        >
          <input
            id="file-upload"
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={handleFileChange}
          />
          <Upload className={`h-10 w-10 mb-3 text-neutral-500 ${dragActive && 'text-emerald-400 animate-bounce'}`} />
          <span className="text-sm font-semibold text-neutral-200">Drag & Drop Corporate Roster</span>
          <span className="text-xs text-neutral-500 mt-1">Accepts CSV or plain text lists (or click to browse)</span>
          
          <div className="mt-6 flex flex-wrap gap-2 justify-center" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => triggerSimulation('terminated')}
              className="rounded-lg bg-neutral-900 border border-white/5 px-3 py-1.5 text-xs text-neutral-300 transition hover:bg-neutral-800"
            >
              Simulate Ingestion of Terminated Roster
            </button>
            <button
              onClick={() => triggerSimulation('orphaned')}
              className="rounded-lg bg-neutral-900 border border-white/5 px-3 py-1.5 text-xs text-neutral-300 transition hover:bg-neutral-800"
            >
              Simulate Ingestion of Credentials
            </button>
          </div>
        </div>
      </div>

      {/* Direct API Sync Panel */}
      <div className="rounded-2xl border border-white/5 bg-neutral-900/40 p-6 backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Automated API Connectors</h3>
            <p className="text-sm text-neutral-400">Direct real-time handshakes into core directory services</p>
          </div>
          <button
            onClick={forceSyncAll}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10"
          >
            <RefreshCw size={13} className="animate-spin-slow" />
            Sync All
          </button>
        </div>

        {/* Connector list */}
        <div className="space-y-3">
          {connectors.map((conn) => {
            const isSyncing = conn.status === 'Syncing';
            const isConnected = conn.status === 'Connected';

            return (
              <div
                key={conn.id}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-neutral-950/20 p-4 transition-all duration-300 hover:border-white/10"
              >
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${isConnected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-neutral-800 text-neutral-500'}`}>
                    {isConnected ? <Wifi size={18} /> : <WifiOff size={18} />}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">{conn.name}</div>
                    <div className="text-xs text-neutral-500 flex items-center gap-1.5">
                      <span>{conn.category}</span>
                      {isConnected && (
                        <>
                          <span className="h-1 w-1 rounded-full bg-neutral-500" />
                          <span className="text-emerald-400 font-medium">{conn.records} vectors matched</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Status Indicator */}
                  {isSyncing ? (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                      <RefreshCw size={12} className="animate-spin" />
                      Syncing...
                    </span>
                  ) : isConnected ? (
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle size={12} />
                      Connected
                    </span>
                  ) : (
                    <span className="text-xs text-neutral-500 font-semibold">
                      Offline
                    </span>
                  )}

                  {/* iOS Toggle Switch */}
                  <button
                    onClick={() => toggleConnector(conn.id)}
                    disabled={isSyncing}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isConnected ? 'bg-emerald-500' : 'bg-neutral-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isConnected ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
