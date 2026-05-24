import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, ShieldAlert, Users, TrendingDown } from 'lucide-react';
import { generateLeakageTrends } from '../../services/seeder';

// Helper hook for smooth number tickers
function useAnimatedCounter(targetValue: number, duration: number = 1000): number {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = count;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * (targetValue - startValue) + startValue));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    window.requestAnimationFrame(step);
  }, [targetValue, duration]);

  return count;
}

interface OverviewMetricsProps {
  totalLeakage: number; // Monthly waste
  totalAudited: number;
  anomaliesCount: number;
}

export const OverviewMetrics: React.FC<OverviewMetricsProps> = ({
  totalLeakage,
  totalAudited,
  anomaliesCount,
}) => {
  const annualLeakage = totalLeakage * 12;
  const animatedAnnual = useAnimatedCounter(annualLeakage);
  const animatedAudited = useAnimatedCounter(totalAudited);
  const animatedWaste = useAnimatedCounter(totalLeakage);

  // Compute threat level based on active leakage
  let threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  let threatColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  let pulseColor = 'bg-emerald-400';
  
  if (annualLeakage > 50000) {
    threatLevel = 'HIGH';
    threatColor = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    pulseColor = 'bg-rose-400';
  } else if (annualLeakage > 15000) {
    threatLevel = 'MEDIUM';
    threatColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    pulseColor = 'bg-amber-400';
  }

  const chartData = generateLeakageTrends();

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {/* Metric 1: Total Annual Leakage */}
        <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-neutral-900/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-rose-500/20">
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-rose-500/5 blur-3xl" />
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-400">Annual Waste Leakage</span>
            <div className="rounded-lg bg-rose-500/10 p-2 text-rose-400">
              <TrendingDown size={18} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight text-white">
              ${animatedAnnual.toLocaleString()}
            </span>
            <span className="ml-1 text-xs text-neutral-400">/ yr</span>
            <p className="mt-1 text-xs text-rose-400/80 font-medium">Lingering unassigned subscriptions</p>
          </div>
        </div>

        {/* Metric 2: Monthly Waste */}
        <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-neutral-900/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-amber-500/20">
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-amber-500/5 blur-3xl" />
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-400">Monthly Run-Rate Leak</span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight text-white">
              ${animatedWaste.toLocaleString()}
            </span>
            <span className="ml-1 text-xs text-neutral-400">/ mo</span>
            <p className="mt-1 text-xs text-amber-400/80 font-medium">
              Across {anomaliesCount} flagged anomalies
            </p>
          </div>
        </div>

        {/* Metric 3: Total Audited Seats */}
        <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-neutral-900/60 p-6 backdrop-blur-xl transition-all duration-300 hover:border-cyan-500/20">
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-cyan-500/5 blur-3xl" />
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-400">Audited SaaS Seats</span>
            <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
              <Users size={18} />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-bold tracking-tight text-white">
              {animatedAudited}
            </span>
            <span className="ml-1 text-xs text-neutral-400">active vectors</span>
            <p className="mt-1 text-xs text-cyan-400/80 font-medium">99.8% corporate coverage</p>
          </div>
        </div>

        {/* Metric 4: Active Threat Level */}
        <div className={`relative overflow-hidden rounded-2xl border bg-neutral-900/60 p-6 backdrop-blur-xl transition-all duration-300 ${threatColor.split(' ')[2]}`}>
          <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-emerald-500/5 blur-3xl" />
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-400">Active Threat Level</span>
            <div className="rounded-lg bg-neutral-800/85 p-2 text-neutral-300">
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className={`text-3xl font-bold tracking-tight ${threatColor.split(' ')[0]}`}>
              {threatLevel}
            </span>
            <span className="relative flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pulseColor}`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${pulseColor}`}></span>
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-400">Instant alerts triggered</p>
        </div>
      </div>

      {/* Historical Trend Chart Card */}
      <div className="rounded-2xl border border-white/5 bg-neutral-900/40 p-6 backdrop-blur-xl">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-bold text-white">Leakage Trend & Recovery Vector</h3>
            <p className="text-sm text-neutral-400">Continuous system audits vs cumulative dollars salvaged</p>
          </div>
          <div className="flex gap-4 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-rose-500" />
              <span className="text-neutral-300">Active Waste Run-rate ($)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-emerald-500" />
              <span className="text-neutral-300">Salvaged Enterprise Spend ($)</span>
            </div>
          </div>
        </div>

        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorLeakage" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorRecovered" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" opacity={0.3} />
              <XAxis
                dataKey="month"
                stroke="#737373"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#737373"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#171717',
                  borderColor: '#262626',
                  borderRadius: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                }}
                labelClassName="text-white font-bold"
                itemStyle={{ color: '#d4d4d4', fontSize: '12px' }}
                formatter={(value: any) => [`$${value.toLocaleString()}`, '']}
              />
              <Area
                type="monotone"
                dataKey="totalLeakage"
                stroke="#f43f5e"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorLeakage)"
              />
              <Area
                type="monotone"
                dataKey="recovered"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorRecovered)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
