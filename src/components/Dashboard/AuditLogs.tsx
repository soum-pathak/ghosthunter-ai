import React, { useEffect, useRef } from 'react';
import type { AuditLog } from '../../types/audit';
import { Terminal, Trash2 } from 'lucide-react';

interface AuditLogsProps {
  logs: AuditLog[];
  onClearLogs: () => void;
}

export const AuditLogs: React.FC<AuditLogsProps> = ({ logs, onClearLogs }) => {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Automatically scroll to the bottom when new logs are ingested
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="rounded-2xl border border-white/5 bg-neutral-950/80 p-5 backdrop-blur-xl font-mono text-xs shadow-2xl relative">
      {/* Terminal Header */}
      <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2 text-white">
          <Terminal size={14} className="text-emerald-400 animate-pulse" />
          <span className="font-bold tracking-wider uppercase text-neutral-300">GhostHunter Core Engine Console Logs</span>
          <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400">
            Live Stream
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <button
            onClick={onClearLogs}
            className="rounded border border-white/5 bg-white/5 p-1 text-neutral-400 hover:bg-white/10 hover:text-white transition"
            title="Clear Console"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Terminal Body / Logs Container */}
      <div className="max-h-[160px] min-h-[120px] overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-neutral-800">
        {logs.map((log) => {
          // Color code logs based on alert level
          let levelTagColor = 'text-neutral-400';
          let messageColor = 'text-neutral-300';
          let levelTag = '[SYSTEM]';

          if (log.level === 'alert') {
            levelTagColor = 'text-rose-500 font-bold';
            messageColor = 'text-rose-300';
            levelTag = '[ALERT]';
          } else if (log.level === 'warning') {
            levelTagColor = 'text-amber-500 font-semibold';
            messageColor = 'text-amber-300';
            levelTag = '[ANOMALY]';
          } else if (log.level === 'secure') {
            levelTagColor = 'text-emerald-400 font-bold shadow-[0_0_8px_rgba(16,185,129,0.2)]';
            messageColor = 'text-emerald-300';
            levelTag = '[SECURE CONTEXT]';
          }

          return (
            <div key={log.id} className="flex flex-col sm:flex-row sm:items-start gap-1 leading-relaxed">
              {/* Timestamp */}
              <span className="text-neutral-500 shrink-0 font-mono text-[10px] select-none">
                [{log.timestamp}]
              </span>
              
              {/* Level / Message */}
              <div className="flex flex-wrap gap-1 items-baseline">
                <span className={`shrink-0 ${levelTagColor}`}>
                  {levelTag}
                </span>
                <span className={messageColor}>
                  {log.message}
                </span>
              </div>
            </div>
          );
        })}

        {/* Scroll Anchor */}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
