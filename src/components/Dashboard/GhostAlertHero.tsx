import React, { useState } from 'react';
import type { GhostAlert } from '../../types/audit';
import { ShieldAlert, Zap } from 'lucide-react';

interface GhostAlertHeroProps {
  anomalies: GhostAlert[];
  onPurgeLicense: (id: string, cost: number, name: string, app: string) => void;
  showHero: boolean;
}

export const GhostAlertHero: React.FC<GhostAlertHeroProps> = ({ anomalies, onPurgeLicense, showHero }) => {
  const [isDismissing, setIsDismissing] = useState(false);

  if (!showHero) return null;

  // Prioritize anomalies originating from custom CSV uploads strictly
  const uploadedAnomalies = anomalies.filter(
    (a) =>
      a.employeeId?.startsWith('emp-csv-') ||
      a.employeeId?.startsWith('emp-sim-')
  );

  if (uploadedAnomalies.length === 0) return null;

  const primaryAnomaly = [...uploadedAnomalies].sort((a, b) => b.monthlyCost - a.monthlyCost)[0];

  const handlePurge = () => {
    setIsDismissing(true);

    // Wait for slide-up/fade transition to finish, then call parent state handler
    setTimeout(() => {
      onPurgeLicense(primaryAnomaly.id, primaryAnomaly.monthlyCost, primaryAnomaly.employeeName, primaryAnomaly.appName);
      setIsDismissing(false);
    }, 450);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-r from-neutral-950 via-rose-950/20 to-neutral-950 p-6 backdrop-blur-2xl transition-all duration-500 transform ${
        isDismissing
          ? 'opacity-0 -translate-y-6 scale-[0.98] pointer-events-none max-h-0 py-0 my-0 border-transparent'
          : 'border-rose-500/30 shadow-[0_0_40px_rgba(244,63,94,0.15)]'
      }`}
      style={{
        maxHeight: isDismissing ? '0px' : '400px',
      }}
    >
      {/* Background neon ambient light */}
      <div className="absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/5 blur-3xl pointer-events-none" />

      <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        {/* Left Column: Danger Title & Details */}
        <div className="space-y-3 flex-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/10 border border-rose-500/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-rose-400 animate-pulse">
            <ShieldAlert size={14} className="animate-bounce" />
            CRITICAL SaaS LEAKAGE VECTOR DETECTED
          </div>

          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white uppercase leading-tight">
            GHOST ACCOUNT ACTIVE: <span className="text-rose-500 underline decoration-rose-500/30 decoration-wavy underline-offset-4">{primaryAnomaly.employeeName.toUpperCase()}</span>
          </h2>

          <p className="text-sm text-neutral-400 max-w-2xl leading-relaxed">
            The machine-learning sentinel discovered a lingering <strong className="text-white font-semibold">{primaryAnomaly.appName}</strong> seat assigned to <span className="text-neutral-200 font-medium">{primaryAnomaly.assignedEmail}</span> ({primaryAnomaly.department} Dept). Cost category is flagged as <span className="text-rose-400 font-bold uppercase">{primaryAnomaly.riskTier} RISK</span> due to: <span className="text-neutral-300 font-medium italic">"{primaryAnomaly.reason}"</span>.
          </p>
        </div>

        {/* Right Column: Bleed Indicator & Instant Purge Action */}
        <div className="flex flex-col items-start md:items-end justify-center shrink-0 gap-4 w-full md:w-auto border-t border-white/5 pt-4 md:border-t-0 md:pt-0">
          <div className="flex items-baseline gap-1 md:text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-500 block mb-0.5">Monthly Financial Bleed</span>
            <div className="text-4xl font-extrabold tracking-tight text-white flex items-center gap-1">
              <span className="text-rose-500 font-black font-mono animate-pulse">$</span>
              <span className="font-mono text-5xl text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.1)]">{primaryAnomaly.monthlyCost}</span>
              <span className="text-xs text-neutral-500 font-normal">/ mo</span>
            </div>
          </div>

          <button
            onClick={handlePurge}
            disabled={isDismissing}
            className="group w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500 px-6 py-3.5 text-sm font-extrabold text-black uppercase tracking-wider shadow-[0_0_30px_rgba(244,63,94,0.3)] hover:bg-white hover:text-black hover:border-white hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] focus:outline-none transition-all duration-300 active:scale-95"
          >
            <Zap size={15} className="group-hover:animate-bounce fill-current" />
            ⚡ INSTANTLY PURGE OVERHEAD SEAT & RECLAIM ${primaryAnomaly.monthlyCost}/mo
          </button>
        </div>
      </div>
    </div>
  );
};
