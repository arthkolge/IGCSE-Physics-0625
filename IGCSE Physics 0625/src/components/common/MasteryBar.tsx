import React from 'react';

export const MasteryBar: React.FC<{
  percent: number;
  label?: string;
  showPercent?: boolean;
  heightClass?: string;
  colorClass?: string;
}> = ({ percent, label, showPercent = true, heightClass = 'h-2', colorClass }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const resolvedColor =
    colorClass ??
    (clamped >= 75
      ? 'bg-emerald-500'
      : clamped >= 40
      ? 'bg-brand-500'
      : clamped > 0
      ? 'bg-amber-500'
      : 'bg-slate-300 dark:bg-slate-700');

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="mb-1 flex items-center justify-between text-xs">
          {label ? <span className="text-slate-600 dark:text-slate-400">{label}</span> : <span />}
          {showPercent && (
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{clamped}%</span>
          )}
        </div>
      )}
      <div className={`w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800 ${heightClass}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${resolvedColor}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
