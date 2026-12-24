import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, Download, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../utils/constants';
import { exportToCsv } from '../utils/csvExport';
import { getTodayDateString } from '../utils/dateUtils';
import { selectAllSubjects } from '../features/subjects/subjectsSelectors';
import {
  selectAttendanceThreshold,
  selectLowAttendanceStudents,
} from '../features/attendance/attendanceSelectors';
import { formatPercentage } from '../features/attendance/attendanceUtils';
import { setAttendanceThreshold } from '../features/preferences/preferencesSlice';
import {
  resetLowAttendanceFilters,
  setLowAttendanceFilters,
} from '../features/filters/filtersSlice';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import { HealthBadge } from '../components/common/StatusBadge';
import { useToast } from '../components/common/ToastContext';

export default function LowAttendance() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const threshold = useSelector(selectAttendanceThreshold);
  const subjects = useSelector(selectAllSubjects);
  const filters = useSelector((state) => state.filters);
  const lowStudents = useSelector(selectLowAttendanceStudents);

  const handleExport = () => {
    const file = exportToCsv({
      filename: `low_attendance_below_${threshold}pct_${getTodayDateString()}`,
      headers: [
        { label: 'Student ID', key: 'studentId' },
        { label: 'Full Name', key: 'fullName' },
        { label: 'Department', key: 'department' },
        { label: 'Semester', key: 'semester' },
        { label: 'Section', key: 'section' },
        { label: 'Present', key: 'present' },
        { label: 'Absent', key: 'absent' },
        { label: 'Internship (PL)', key: 'internship' },
        { label: 'Engagement (E)', key: 'engagement' },
        { label: 'Eligible Sessions', key: 'eligibleSessions' },
        { label: 'Attendance %', accessor: (r) => formatPercentage(r.percentage) },
        { label: 'Shortfall %', accessor: (r) => `${r.shortfall}%` },
      ],
      rows: lowStudents,
    });
    showToast(`Exported ${lowStudents.length} low-attendance alerts to ${file}.`, 'success', 'CSV Downloaded');
  };

  const hasFilters = Boolean(
    filters.lowAttendanceDepartment ||
      filters.lowAttendanceSemester ||
      filters.lowAttendanceSection ||
      filters.lowAttendanceSubjectId
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Low Attendance Monitoring"
        subtitle="Identify students falling below the configurable minimum attendance requirement."
        badge={
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full border ${
              lowStudents.length > 0
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {lowStudents.length} Below {threshold}%
          </span>
        }
        actions={
          <button
            type="button"
            onClick={handleExport}
            disabled={lowStudents.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-xs disabled:opacity-50"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Export List CSV
          </button>
        }
      />

      {/* Configurable Threshold Panel */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Minimum Attendance Threshold
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Default is 45%. Adjusting this slider immediately recalculates alerts and dashboard badges via Redux selectors.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 min-w-[260px]">
          <input
            type="range"
            min="10"
            max="95"
            step="1"
            value={threshold}
            onChange={(e) => dispatch(setAttendanceThreshold(Number(e.target.value)))}
            className="flex-1 accent-indigo-600 cursor-pointer"
            aria-label="Attendance threshold slider"
          />
          <div className="flex items-center gap-1">
            <input
              type="number"
              min="0"
              max="100"
              value={threshold}
              onChange={(e) => dispatch(setAttendanceThreshold(Number(e.target.value)))}
              className="w-16 px-2 py-1.5 text-sm font-bold text-center border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-400"
              aria-label="Attendance threshold input"
            />
            <span className="text-sm font-bold text-slate-600">%</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={filters.lowAttendanceDepartment}
            onChange={(e) =>
              dispatch(setLowAttendanceFilters({ lowAttendanceDepartment: e.target.value }))
            }
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={filters.lowAttendanceSemester}
            onChange={(e) =>
              dispatch(setLowAttendanceFilters({ lowAttendanceSemester: e.target.value }))
            }
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>

          <select
            value={filters.lowAttendanceSection}
            onChange={(e) =>
              dispatch(setLowAttendanceFilters({ lowAttendanceSection: e.target.value }))
            }
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="">All Sections</option>
            {SECTIONS.map((s) => (
              <option key={s} value={s}>
                Section {s}
              </option>
            ))}
          </select>

          <select
            value={filters.lowAttendanceSubjectId}
            onChange={(e) =>
              dispatch(setLowAttendanceFilters({ lowAttendanceSubjectId: e.target.value }))
            }
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
          >
            <option value="">All Subjects (Overall)</option>
            {subjects.map((sub) => (
              <option key={sub.subjectId} value={sub.subjectId}>
                {sub.subjectCode} — {sub.subjectName}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => dispatch(resetLowAttendanceFilters())}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {lowStudents.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title={`No students below ${threshold}% attendance`}
            description="Great news! Every student matching the active filters currently meets or exceeds the configured threshold."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Sem / Sec</th>
                  <th className="px-4 py-3">Breakdown</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Shortfall</th>
                  <th className="px-4 py-3">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {lowStudents.map((student) => (
                  <tr key={student.studentId} className="hover:bg-rose-50/30 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-slate-900">{student.fullName}</p>
                      <p className="text-xs font-mono text-slate-500">{student.studentId}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                      {student.department}
                    </td>
                    <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 font-semibold text-slate-700">
                        Sem {student.semester} · {student.section}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      P:{student.present} · A:{student.absent} · PL:{student.internship} · E:{student.engagement}
                    </td>
                    <td className="px-4 py-3.5">
                      <ProgressBar
                        percentage={student.percentage}
                        threshold={threshold}
                        showLabel
                      />
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-rose-600 whitespace-nowrap tabular-nums">
                      -{student.shortfall.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <HealthBadge percentage={student.percentage} threshold={threshold} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
