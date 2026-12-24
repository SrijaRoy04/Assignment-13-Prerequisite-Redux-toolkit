import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  XCircle,
  Briefcase,
  Award,
  TrendingUp,
  AlertTriangle,
  ClipboardCheck,
  BarChart3,
  ArrowRight,
  Activity,
} from 'lucide-react';
import {
  selectAttendanceActivityLog,
  selectDailyAttendanceSummaries,
  selectDashboardStats,
  selectDepartmentWiseSummaries,
  selectLowAttendanceStudents,
  selectMonthlyAttendanceReports,
  selectSubjectWiseSummaries,
} from '../features/attendance/attendanceSelectors';
import { formatPercentage } from '../features/attendance/attendanceUtils';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import ProgressBar from '../components/common/ProgressBar';
import { HealthBadge } from '../components/common/StatusBadge';
import {
  AttendanceBarChart,
  AttendanceTrendLineChart,
  StatusDistributionPieChart,
} from '../components/charts/AttendanceCharts';

export default function Dashboard() {
  const navigate = useNavigate();
  const stats = useSelector(selectDashboardStats);
  const dailyData = useSelector(selectDailyAttendanceSummaries);
  const monthlyData = useSelector(selectMonthlyAttendanceReports);
  const subjectData = useSelector(selectSubjectWiseSummaries);
  const departmentData = useSelector(selectDepartmentWiseSummaries);
  const lowAttendance = useSelector(selectLowAttendanceStudents);
  const activityLog = useSelector(selectAttendanceActivityLog);

  const subjectChartData = subjectData.map((s) => ({
    ...s,
    label: s.subjectCode,
  }));

  const deptChartData = departmentData.map((d) => ({
    ...d,
    label: d.department.split(' ')[0],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Attendance Dashboard"
        subtitle="Real-time overview derived directly from your centralized Redux attendance records."
        actions={
          <>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-xs transition-colors"
            >
              <BarChart3 className="h-4 w-4 text-slate-500" />
              View Reports
            </button>
            <button
              type="button"
              onClick={() => navigate('/attendance')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-colors"
            >
              <ClipboardCheck className="h-4 w-4" />
              Mark Attendance
            </button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={stats.totalStudents}
          subtitle={`Across ${stats.totalSubjects} active subjects`}
          icon={Users}
          tone="navy"
          onClick={() => navigate('/students')}
        />
        <StatCard
          label="Overall Attendance"
          value={formatPercentage(stats.overallPercentage)}
          subtitle={`${stats.totalRecords} total session logs`}
          icon={TrendingUp}
          tone="indigo"
          badge={`Min ${stats.threshold}%`}
          onClick={() => navigate('/reports')}
        />
        <StatCard
          label="Present (P)"
          value={stats.totalPresent}
          subtitle="Regular attended sessions"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Below Threshold"
          value={stats.studentsBelowThreshold}
          subtitle={`Students below ${stats.threshold}% attendance`}
          icon={AlertTriangle}
          tone={stats.studentsBelowThreshold > 0 ? 'rose' : 'emerald'}
          badge={stats.studentsBelowThreshold > 0 ? 'Action Needed' : 'All Clear'}
          onClick={() => navigate('/low-attendance')}
        />
      </div>

      {/* Secondary Status Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Total Absent (A)"
          value={stats.totalAbsent}
          subtitle="Counted as not attended"
          icon={XCircle}
          tone="rose"
        />
        <StatCard
          label="Internship Placed (PL)"
          value={stats.totalInternship}
          subtitle="Excluded from denominator by default"
          icon={Briefcase}
          tone="indigo"
        />
        <StatCard
          label="Official Engagement (E)"
          value={stats.totalEngagement}
          subtitle="Counted as attended, tracked separately"
          icon={Award}
          tone="amber"
        />
      </div>

      {/* Charts Row 1: Daily Trend + Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Daily Attendance Trend</h2>
              <p className="text-xs text-slate-500">Attendance percentage across recorded session dates</p>
            </div>
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
              {dailyData.length} dates
            </span>
          </div>
          <AttendanceTrendLineChart data={dailyData.slice(-14)} threshold={stats.threshold} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="mb-3">
            <h2 className="text-base font-bold text-slate-900">Status Distribution</h2>
            <p className="text-xs text-slate-500">Breakdown of P, A, PL & E records</p>
          </div>
          <StatusDistributionPieChart data={stats.statusDistribution} />
        </div>
      </div>

      {/* Charts Row 2: Subject-wise + Monthly Trend + Department-wise */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Subject-wise Attendance</h2>
            <p className="text-xs text-slate-500">Average percentage per subject code</p>
          </div>
          <AttendanceBarChart
            data={subjectChartData}
            xKey="label"
            threshold={stats.threshold}
            height={230}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Monthly Trend</h2>
            <p className="text-xs text-slate-500">Month-over-month attendance rate</p>
          </div>
          <AttendanceTrendLineChart
            data={monthlyData}
            xKey="label"
            threshold={stats.threshold}
            height={230}
          />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">Department Comparison</h2>
            <p className="text-xs text-slate-500">Overall attendance by department</p>
          </div>
          <AttendanceBarChart
            data={deptChartData}
            xKey="label"
            barColor="#0f172a"
            threshold={stats.threshold}
            height={230}
          />
        </div>
      </div>

      {/* Bottom Row: Low Attendance Alerts + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Students Below Threshold ({stats.threshold}%)
                </h2>
                <p className="text-xs text-slate-500">
                  Immediate academic follow-up recommended
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/low-attendance')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {lowAttendance.length === 0 ? (
            <div className="py-10 text-center text-sm text-emerald-700 bg-emerald-50/40">
              All active students are currently meeting the {stats.threshold}% minimum threshold!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-100">
                    <th className="px-5 py-3">Student</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {lowAttendance.slice(0, 6).map((student) => (
                    <tr key={student.studentId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{student.fullName}</p>
                        <p className="text-xs text-slate-500">{student.studentId}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {student.department} · Sem {student.semester}-{student.section}
                      </td>
                      <td className="px-4 py-3">
                        <ProgressBar
                          percentage={student.percentage}
                          threshold={stats.threshold}
                          showLabel
                        />
                      </td>
                      <td className="px-4 py-3">
                        <HealthBadge percentage={student.percentage} threshold={stats.threshold} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
              <p className="text-xs text-slate-500">Logged via Redux middleware</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 overflow-y-auto max-h-[320px]">
            {activityLog.slice(0, 8).map((event) => {
              const dotColor =
                event.severity === 'error'
                  ? 'bg-rose-500'
                  : event.severity === 'warning'
                  ? 'bg-amber-500'
                  : event.severity === 'success'
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500';
              return (
                <div key={event.id} className="px-5 py-3 flex items-start gap-3 hover:bg-slate-50/60">
                  <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800">{event.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {event.description}
                    </p>
                  </div>
                </div>
              );
            })}
            {activityLog.length === 0 && (
              <p className="px-5 py-10 text-xs text-center text-slate-400">
                No recent events yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
