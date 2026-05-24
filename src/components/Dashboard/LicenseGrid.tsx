import React, { useState } from 'react';
import type { GhostAlert } from '../../types/audit';
import { Trash2, Search, Filter, ShieldAlert, Award } from 'lucide-react';

interface LicenseGridProps {
  anomalies: GhostAlert[];
  onPurgeLicense: (id: string, cost: number, name: string, app: string) => void;
}

export const LicenseGrid: React.FC<LicenseGridProps> = ({ anomalies, onPurgeLicense }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedRisk, setSelectedRisk] = useState('All');
  const [selectedApp, setSelectedApp] = useState('All');
  const [purgingIds, setPurgingIds] = useState<Set<string>>(new Set());

  // Unique departments, risks, apps for filtering dropdowns
  const departments = ['All', ...Array.from(new Set(anomalies.map((a) => a.department)))].filter(Boolean);
  const risks = ['All', 'high', 'medium', 'low'];
  const apps = ['All', ...Array.from(new Set(anomalies.map((a) => a.appName)))];

  const handlePurge = (alert: GhostAlert) => {
    // Add to purging set to trigger slide-out animation
    setPurgingIds((prev) => {
      const next = new Set(prev);
      next.add(alert.id);
      return next;
    });

    // Wait for transition animation to complete, then bubble up state change
    setTimeout(() => {
      onPurgeLicense(alert.id, alert.monthlyCost, alert.employeeName, alert.appName);
      setPurgingIds((prev) => {
        const next = new Set(prev);
        next.delete(alert.id);
        return next;
      });
    }, 450);
  };

  // Filter anomalies based on selection
  const filteredAnomalies = anomalies.filter((a) => {
    const matchesSearch =
      a.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.assignedEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.appName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDept = selectedDept === 'All' || a.department === selectedDept;
    const matchesRisk = selectedRisk === 'All' || a.riskTier === selectedRisk;
    const matchesApp = selectedApp === 'All' || a.appName === selectedApp;

    return matchesSearch && matchesDept && matchesRisk && matchesApp;
  });

  return (
    <div className="rounded-2xl border border-white/5 bg-neutral-900/40 p-6 backdrop-blur-xl space-y-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            Flagged Spend Anomalies
            <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-400">
              {anomalies.length} Flagged
            </span>
          </h3>
          <p className="text-sm text-neutral-400">Select and terminate redundant, idle, or unlinked software licenses</p>
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search employee or app..."
            className="w-full rounded-xl border border-white/5 bg-neutral-900/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder-neutral-500 outline-none transition duration-200 focus:border-emerald-500/30 focus:ring-1 focus:ring-emerald-500/30"
          />
        </div>

        {/* Department Filter */}
        <div className="relative">
          <Filter className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400 pointer-events-none" />
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full appearance-none rounded-xl border border-white/5 bg-neutral-900/60 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition duration-200 focus:border-emerald-500/30"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Risk Filter */}
        <div className="relative">
          <ShieldAlert className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400 pointer-events-none" />
          <select
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value)}
            className="w-full appearance-none rounded-xl border border-white/5 bg-neutral-900/60 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition duration-200 focus:border-emerald-500/30"
          >
            <option value="All">All Risks</option>
            {risks.map((r) => (
              <option key={r} value={r}>{r.toUpperCase()}</option>
            ))}
          </select>
        </div>

        {/* SaaS App Filter */}
        <div className="relative">
          <Award className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400 pointer-events-none" />
          <select
            value={selectedApp}
            onChange={(e) => setSelectedApp(e.target.value)}
            className="w-full appearance-none rounded-xl border border-white/5 bg-neutral-900/60 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition duration-200 focus:border-emerald-500/30"
          >
            <option value="All">All Apps</option>
            {apps.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto rounded-xl border border-white/5 bg-neutral-950/20">
        <table className="w-full border-collapse text-left text-sm text-neutral-300">
          <thead className="bg-white/5 text-xs font-semibold uppercase tracking-wider text-neutral-400">
            <tr>
              <th className="px-6 py-4">Employee</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">App Vector</th>
              <th className="px-6 py-4">Monthly Cost</th>
              <th className="px-6 py-4">Days Idle</th>
              <th className="px-6 py-4">Risk Tier</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredAnomalies.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-neutral-500 font-medium">
                  No spend leakage anomalies found matching current filters.
                </td>
              </tr>
            ) : (
              filteredAnomalies.map((alert) => {
                const isPurging = purgingIds.has(alert.id);
                return (
                  <tr
                    key={alert.id}
                    className={`transition-all duration-500 transform ${
                      isPurging ? 'opacity-0 -translate-x-12 scale-95 pointer-events-none bg-rose-500/10' : 'hover:bg-white/2'
                    }`}
                  >
                    {/* Employee info */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{alert.employeeName}</div>
                      <div className="text-xs text-neutral-500">{alert.assignedEmail}</div>
                    </td>

                    {/* Department */}
                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-neutral-800/60 px-2.5 py-1 text-xs font-medium text-neutral-300">
                        {alert.department}
                      </span>
                    </td>

                    {/* App Vector */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-medium text-neutral-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                        {alert.appName}
                      </div>
                      <div className="text-[10px] text-neutral-500 max-w-[180px] truncate" title={alert.reason}>
                        {alert.reason}
                      </div>
                    </td>

                    {/* Cost */}
                    <td className="px-6 py-4 text-white font-semibold">
                      ${alert.monthlyCost}
                      <span className="text-neutral-500 text-xs font-normal">/mo</span>
                    </td>

                    {/* Days Idle */}
                    <td className="px-6 py-4 font-mono text-neutral-300">
                      {alert.daysIdle} days
                    </td>

                    {/* Risk Tier Tag */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                          alert.riskTier === 'high'
                            ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                            : alert.riskTier === 'medium'
                            ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20'
                            : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                        }`}
                      >
                        <span className="h-1 w-1 rounded-full bg-current" />
                        {alert.riskTier}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handlePurge(alert)}
                        className="group inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.05)] transition-all duration-300 hover:scale-[1.02] hover:bg-emerald-500 hover:text-black hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] focus:outline-none"
                      >
                        <Trash2 size={13} className="group-hover:animate-pulse" />
                        Purge License & Recover ${alert.monthlyCost}/mo
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
