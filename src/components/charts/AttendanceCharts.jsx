import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
  ReferenceLine,
} from 'recharts';

const TOOLTIP_STYLE = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '12px',
  boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
  fontSize: '12px',
  color: '#0f172a',
};

export function StatusDistributionPieChart({ data = [] }) {
  const nonZero = data.filter((d) => d.value > 0);
  if (nonZero.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-400">
        No attendance data available.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={nonZero}
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={88}
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
          >
            {nonZero.map((entry) => (
              <Cell key={entry.code || entry.name} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '12px', color: '#475569' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AttendanceTrendLineChart({
  data = [],
  xKey = 'label',
  threshold = 45,
  height = 260,
}) {
  if (data.length === 0) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-sm text-slate-400">
        No trend data for selected filters.
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val, name) =>
              name === 'Attendance %' ? [`${val ?? 0}%`, name] : [val, name]
            }
          />
          <ReferenceLine
            y={threshold}
            stroke="#e11d48"
            strokeDasharray="4 4"
            label={{
              value: `Min ${threshold}%`,
              position: 'insideTopRight',
              fill: '#e11d48',
              fontSize: 11,
            }}
          />
          <Line
            type="monotone"
            dataKey="percentage"
            name="Attendance %"
            stroke="#4f46e5"
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 5.5 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AttendanceBarChart({
  data = [],
  xKey = 'label',
  barColor = '#4f46e5',
  threshold = 45,
  height = 260,
  barName = 'Attendance %',
}) {
  if (data.length === 0) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-sm text-slate-400">
        No comparison data available.
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(val) => [`${val ?? 0}%`, barName]}
          />
          <ReferenceLine y={threshold} stroke="#e11d48" strokeDasharray="4 4" />
          <Bar dataKey="percentage" name={barName} fill={barColor} radius={[6, 6, 0, 0]} maxBarSize={44}>
            {data.map((entry, idx) => (
              <Cell
                key={entry.key || entry.subjectId || entry.department || idx}
                fill={
                  entry.percentage !== null && entry.percentage < threshold
                    ? '#e11d48'
                    : barColor
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusStackedBarChart({ data = [], xKey = 'label', height = 260 }) {
  if (data.length === 0) {
    return (
      <div style={{ height }} className="flex items-center justify-center text-sm text-slate-400">
        No records available.
      </div>
    );
  }

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="present" name="Present (P)" stackId="a" fill="#059669" radius={[0, 0, 0, 0]} />
          <Bar dataKey="engagement" name="Engagement (E)" stackId="a" fill="#d97706" />
          <Bar dataKey="internship" name="Internship (PL)" stackId="a" fill="#4f46e5" />
          <Bar dataKey="absent" name="Absent (A)" stackId="a" fill="#e11d48" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
