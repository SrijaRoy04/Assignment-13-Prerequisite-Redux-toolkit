import React from 'react';

const TONE_MAP = {
  navy: {
    icon: 'bg-slate-900 text-white',
    ring: 'hover:border-slate-300',
    accent: 'text-slate-900',
  },
  indigo: {
    icon: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
    ring: 'hover:border-indigo-200',
    accent: 'text-indigo-700',
  },
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
    ring: 'hover:border-emerald-200',
    accent: 'text-emerald-700',
  },
  rose: {
    icon: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
    ring: 'hover:border-rose-200',
    accent: 'text-rose-700',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
    ring: 'hover:border-amber-200',
    accent: 'text-amber-700',
  },
};

export default function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = 'indigo',
  onClick,
  badge,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.indigo;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs transition-all duration-200 ${styles.ring} ${
        onClick ? 'cursor-pointer hover:shadow-md active:scale-[0.99]' : 'hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl shrink-0 ${styles.icon}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || badge) && (
        <div className="mt-3 flex items-center justify-between gap-2">
          {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
          {badge && (
            <span className={`text-[11px] font-semibold whitespace-nowrap ${styles.accent}`}>
              {badge}
            </span>
          )}
        </div>
      )}
    </Wrapper>
  );
}
