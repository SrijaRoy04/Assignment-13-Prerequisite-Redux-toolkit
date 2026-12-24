import React from 'react';
import { ATTENDANCE_STATUS_META } from '../../utils/constants';

export function AttendanceStatusBadge({ status, showCode = true }) {
  const meta = ATTENDANCE_STATUS_META[status];
  if (!meta) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
        Unmarked
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${meta.bgClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {showCode ? `${meta.code} · ${meta.shortLabel}` : meta.label}
    </span>
  );
}

export function HealthBadge({ percentage, threshold = 45 }) {
  if (percentage === null || percentage === undefined) {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
        N/A
      </span>
    );
  }
  if (percentage < Math.max(threshold - 15, 25)) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
        Critical
      </span>
    );
  }
  if (percentage < threshold) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Low
      </span>
    );
  }
  if (percentage < 75) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
        Satisfactory
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Good
    </span>
  );
}
