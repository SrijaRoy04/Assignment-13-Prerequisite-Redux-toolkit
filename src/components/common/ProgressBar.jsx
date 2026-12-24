import React from 'react';

export default function ProgressBar({ percentage, threshold = 45, height = 'h-2', showLabel = false }) {
  if (percentage === null || percentage === undefined || Number.isNaN(percentage)) {
    return (
      <div className="flex items-center gap-2 min-w-[90px]">
        <div className={`flex-1 ${height} rounded-full bg-slate-100 overflow-hidden`} />
        {showLabel && <span className="text-xs font-medium text-slate-400 w-11 text-right">N/A</span>}
      </div>
    );
  }

  const clamped = Math.min(100, Math.max(0, Number(percentage)));
  const color =
    clamped < Math.max(threshold - 15, 25)
      ? 'bg-rose-500'
      : clamped < threshold
      ? 'bg-amber-500'
      : clamped < 75
      ? 'bg-indigo-500'
      : 'bg-emerald-500';

  return (
    <div className="flex items-center gap-2.5 min-w-[110px]">
      <div className={`flex-1 ${height} rounded-full bg-slate-100 overflow-hidden relative`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold tabular-nums text-slate-700 w-11 text-right">
          {clamped.toFixed(1)}%
        </span>
      )}
    </div>
  );
}
