import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, RotateCcw, BarChart3 } from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../utils/constants';
import { exportToCsv } from '../utils/csvExport';
import { selectAllStudents } from '../features/students/studentsSelectors';
import { selectAllSubjects } from '../features/subjects/subjectsSelectors';
import {
  selectAttendanceThreshold,
  selectReportRows,
  selectReportSummary,
} from '../features/attendance/attendanceSelectors';
import { formatPercentage } from '../features/attendance/attendanceUtils';
import { resetReportFilters, setReportFilters } from '../features/filters/filtersSlice';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import {
  AttendanceBarChart,
  AttendanceTrendLineChart,
  StatusDistributionPieChart,
  StatusStackedBarChart,
} from '../components/charts/AttendanceCharts';
import { useToast } from '../components/common/ToastContext';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily Report' },
  { id: 'monthly', label: 'Monthly Report' },
  { id: 'student', label: 'Student-wise' },
  { id: 'subject', label: 'Subject-wise' },
  { id: 'semester', label: 'Semester-wise' },
  { id: 'range', label: 'Date Range' },
];

export default function Reports() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const filters = useSelector((state) => state.filters);
  const students = useSelector(selectAllStudents);
  const subjects = useSelector(selectAllSubjects);
  const threshold = useSelector(selectAttendanceThreshold);
  const summary = useSelector(selectReportSummary);
  const rows = useSelector(selectReportRows);

  const reportType = filters.reportType || 'daily';

  const statusDistribution = [
    { name: 'Present (P)', code: 'P', value: summary.present, color: '#059669' },
    { name: 'Absent (A)', code: 'A', value: summary.absent, color: '#e11d48' },
    { name: 'Internship (PL)', code: 'PL', value: summary.internship, color: '#4f46e5' },
    { name: 'Engagement (E)', code: 'E', value: summary.engagement, color: '#d97706' },
  ];

  const chartData = rows.map((r) => ({
    ...r,
    shortLabel:
      reportType === 'subject'
        ? r.subjectCode || r.label
        : reportType === 'student'
        ? r.studentId || r.label
        : r.label,
  }));

  const handleExportCsv = () => {
    const periodSuffix =
      reportType === 'daily'
        ? filters.reportDate
        : reportType === 'monthly'
        ? filters.reportMonth
        : reportType === 'range'
        ? `${filters.reportStartDate}_to_${filters.reportEndDate}`
        : 'all';

    const filename = `attendance_report_${reportType}_${periodSuffix}`;

    const headers = [
      { label: reportType === 'student' ? 'Student ID' : 'Category', accessor: (r) => r.studentId || r.subjectCode || r.label },
      { label: 'Name / Label', key: 'label' },
      ...(reportType === 'student' || reportType === 'subject' || reportType === 'daily'
        ? [
            { label: 'Department', key: 'department' },
            { label: 'Semester', key: 'semester' },
            { label: 'Section', key: 'section' },
          ]
        : []),
      { label: 'Unique Students', key: 'uniqueStudents' },
      { label: 'Total Sessions', key: 'totalSessions' },
      { label: 'Eligible Sessions', key: 'eligibleSessions' },
      { label: 'Present (P)', key: 'present' },
      { label: 'Absent (A)', key: 'absent' },
      { label: 'Internship (PL)', key: 'internship' },
      { label: 'Official Engagement (E)', key: 'engagement' },
      { label: 'Attendance %', accessor: (r) => formatPercentage(r.percentage) },
    ];

    const file = exportToCsv({ filename, headers, rows });
    showToast(`Downloaded ${file} (${rows.length} rows).`, 'success', 'Report Exported');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Attendance Reports"
        subtitle="Generate daily, monthly, student-wise, subject-wise, semester-wise, and custom date-range reports."
        actions={
          <>
            <button
              type="button"
              onClick={() => dispatch(resetReportFilters())}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-xs"
            >
              <RotateCcw className="h-4 w-4 text-slate-500" />
              Reset Filters
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={rows.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
          </>
        }
      />

      {/* Report Type Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 shadow-xs flex items-center gap-1 overflow-x-auto">
        {REPORT_TABS.map((tab) => {
          const active = reportType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => dispatch(setReportFilters({ reportType: tab.id }))}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filters Panel */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {reportType === 'daily' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
                Report Date
              </label>
              <input
                type="date"
                value={filters.reportDate}
                onChange={(e) => dispatch(setReportFilters({ reportDate: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          )}

          {reportType === 'monthly' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
                Report Month
              </label>
              <input
                type="month"
                value={filters.reportMonth}
                onChange={(e) => dispatch(setReportFilters({ reportMonth: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          )}

          {reportType === 'range' && (
            <>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={filters.reportStartDate}
                  onChange={(e) => dispatch(setReportFilters({ reportStartDate: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={filters.reportEndDate}
                  onChange={(e) => dispatch(setReportFilters({ reportEndDate: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Student
            </label>
            <select
              value={filters.reportStudentId}
              onChange={(e) => dispatch(setReportFilters({ reportStudentId: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="">All Students</option>
              {students.map((s) => (
                <option key={s.studentId} value={s.studentId}>
                  {s.studentId} — {s.fullName}
                  {s.isDeleted ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Subject
            </label>
            <select
              value={filters.reportSubjectId}
              onChange={(e) => dispatch(setReportFilters({ reportSubjectId: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.subjectId} value={sub.subjectId}>
                  {sub.subjectCode} — {sub.subjectName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Department
            </label>
            <select
              value={filters.reportDepartment}
              onChange={(e) => dispatch(setReportFilters({ reportDepartment: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Semester
            </label>
            <select
              value={filters.reportSemester}
              onChange={(e) => dispatch(setReportFilters({ reportSemester: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="">All Semesters</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">
              Section
            </label>
            <select
              value={filters.reportSection}
              onChange={(e) => dispatch(setReportFilters({ reportSection: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              <option value="">All Sections</option>
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  Section {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Report KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Students', value: summary.uniqueStudents, cls: 'bg-white border-slate-200 text-slate-900' },
          { label: 'Present (P)', value: summary.present, cls: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
          { label: 'Absent (A)', value: summary.absent, cls: 'bg-rose-50 border-rose-200 text-rose-700' },
          { label: 'Internship (PL)', value: summary.internship, cls: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
          { label: 'Engagement (E)', value: summary.engagement, cls: 'bg-amber-50 border-amber-200 text-amber-700' },
          { label: 'Attendance %', value: formatPercentage(summary.percentage), cls: 'bg-slate-900 border-slate-900 text-white' },
        ].map((card) => (
          <div key={card.label} className={`rounded-2xl border p-4 ${card.cls}`}>
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-75">
              {card.label}
            </p>
            <p className="text-xl font-bold mt-1 tabular-nums">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            {reportType === 'range' || reportType === 'monthly'
              ? 'Attendance Percentage Trend'
              : 'Attendance Breakdown Comparison'}
          </h2>
          {reportType === 'range' || reportType === 'monthly' ? (
            <AttendanceTrendLineChart
              data={chartData}
              xKey="shortLabel"
              threshold={threshold}
              height={250}
            />
          ) : reportType === 'daily' || reportType === 'semester' ? (
            <StatusStackedBarChart data={chartData} xKey="shortLabel" height={250} />
          ) : (
            <AttendanceBarChart
              data={chartData.slice(0, 15)}
              xKey="shortLabel"
              threshold={threshold}
              height={250}
            />
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Status Distribution</h2>
          <StatusDistributionPieChart data={statusDistribution} />
        </div>
      </div>

      {/* Detailed Report Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Detailed {REPORT_TABS.find((t) => t.id === reportType)?.label} ({rows.length} rows)
          </h2>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No data for selected report filters"
            description="Try picking a different date (for example 2026-12-23), month, or clearing filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">
                    {reportType === 'student'
                      ? 'Student'
                      : reportType === 'subject'
                      ? 'Subject'
                      : reportType === 'daily'
                      ? 'Session / Subject'
                      : 'Period / Cohort'}
                  </th>
                  <th className="px-4 py-3 text-center">Students</th>
                  <th className="px-4 py-3 text-center">P</th>
                  <th className="px-4 py-3 text-center">A</th>
                  <th className="px-4 py-3 text-center">PL</th>
                  <th className="px-4 py-3 text-center">E</th>
                  <th className="px-4 py-3 text-center">Eligible</th>
                  <th className="px-4 py-3">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {rows.map((row) => (
                  <tr key={row.key} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-900">
                        {row.label}
                        {row.isDeleted && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">
                            Archived
                          </span>
                        )}
                      </p>
                      {(row.studentId || row.department) && (
                        <p className="text-xs text-slate-500">
                          {[
                            row.studentId,
                            row.department,
                            row.semester ? `Sem ${row.semester}` : '',
                            row.section ? `Sec ${row.section}` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-slate-700 tabular-nums">
                      {row.uniqueStudents}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-emerald-700 tabular-nums">
                      {row.present}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-rose-700 tabular-nums">
                      {row.absent}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-indigo-700 tabular-nums">
                      {row.internship}
                    </td>
                    <td className="px-4 py-3 text-center text-xs font-semibold text-amber-700 tabular-nums">
                      {row.engagement}
                    </td>
                    <td className="px-4 py-3 text-center text-xs text-slate-600 tabular-nums">
                      {row.eligibleSessions}
                    </td>
                    <td className="px-4 py-3">
                      <ProgressBar
                        percentage={row.percentage}
                        threshold={threshold}
                        showLabel
                      />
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
