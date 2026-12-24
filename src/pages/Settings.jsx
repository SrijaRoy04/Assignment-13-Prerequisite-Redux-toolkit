import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  RotateCcw,
  RefreshCw,
  Sliders,
  Database,
  Activity,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import {
  resetPreferences,
  setAttendanceThreshold,
  setCompactTables,
  setExcludeInternshipFromDenominator,
  setIncludeOfficialEngagement,
  updateInstitutionSettings,
} from '../features/preferences/preferencesSlice';
import { replaceStudents } from '../features/students/studentsSlice';
import { replaceSubjects } from '../features/subjects/subjectsSlice';
import { replaceAttendance } from '../features/attendance/attendanceSlice';
import { fetchStudents } from '../features/students/studentsThunks';
import { fetchSubjects } from '../features/subjects/subjectsThunks';
import { fetchAttendanceRecords } from '../features/attendance/attendanceThunks';
import { resetAllFilters } from '../features/filters/filtersSlice';
import { selectAttendanceActivityLog } from '../features/attendance/attendanceSelectors';
import { clearPersistedState, savePersistedState } from '../app/persistence';
import { getSeedDataset } from '../services/seedData';
import PageHeader from '../components/common/PageHeader';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/ToastContext';

export default function Settings() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const preferences = useSelector((state) => state.preferences);
  const studentCount = useSelector((state) => state.students.items.length);
  const subjectCount = useSelector((state) => state.subjects.items.length);
  const recordCount = useSelector((state) => state.attendance.records.length);
  const activityLog = useSelector(selectAttendanceActivityLog);
  const fullState = useSelector((state) => state);

  const [institutionName, setInstitutionName] = useState(preferences.institutionName);
  const [academicTerm, setAcademicTerm] = useState(preferences.academicTerm);
  const [adminName, setAdminName] = useState(preferences.adminName);
  const [adminRole, setAdminRole] = useState(preferences.adminRole);
  const [resetOpen, setResetOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const handleSaveInstitution = (e) => {
    e.preventDefault();
    dispatch(
      updateInstitutionSettings({
        institutionName: institutionName.trim() || 'AttendIQ University',
        academicTerm: academicTerm.trim() || 'Fall Semester 2026',
        adminName: adminName.trim() || 'Dr. Elena Rostova',
        adminRole: adminRole.trim() || 'Academic Registrar',
      })
    );
    showToast('Institution preferences saved and persisted.', 'success', 'Settings Saved');
  };

  const handleSyncApi = async () => {
    setSyncing(true);
    try {
      await Promise.all([
        dispatch(fetchStudents()).unwrap(),
        dispatch(fetchSubjects()).unwrap(),
        dispatch(fetchAttendanceRecords()).unwrap(),
      ]);
      showToast('Synced students, subjects, and attendance via Axios API thunks.', 'success', 'Sync Complete');
    } catch (err) {
      showToast(err || 'Sync failed.', 'error', 'Sync Error');
    } finally {
      setSyncing(false);
    }
  };

  const handleResetDemoData = () => {
    clearPersistedState();
    const seed = getSeedDataset();
    dispatch(replaceStudents(seed.students));
    dispatch(replaceSubjects(seed.subjects));
    dispatch(replaceAttendance(seed.attendance));
    dispatch(resetPreferences());
    dispatch(resetAllFilters());
    savePersistedState({
      ...fullState,
      students: { items: seed.students },
      subjects: { items: seed.subjects },
      attendance: { records: seed.attendance, activityLog: [] },
      preferences: {
        attendanceThreshold: 45,
        includeOfficialEngagementAsAttended: true,
        excludeInternshipFromDenominator: true,
        sidebarCollapsed: false,
        compactTables: false,
        institutionName: 'AttendIQ University',
        academicTerm: 'Fall Semester 2026',
        adminName: 'Dr. Elena Rostova',
        adminRole: 'Academic Registrar',
      },
    });
    setInstitutionName('AttendIQ University');
    setAcademicTerm('Fall Semester 2026');
    setAdminName('Dr. Elena Rostova');
    setAdminRole('Academic Registrar');
    setResetOpen(false);
    showToast(
      `Demo data restored: ${seed.students.length} students, ${seed.subjects.length} subjects, ${seed.attendance.length} records.`,
      'info',
      'Demo Data Reset'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Settings"
        subtitle="Configure attendance calculation rules, threshold preferences, persistence, and Redux diagnostics."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Institution & Profile */}
        <form
          onSubmit={handleSaveInstitution}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Institution Profile</h2>
              <p className="text-xs text-slate-500">Displayed in header and navigation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution Name
              </label>
              <input
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Term
              </label>
              <input
                type="text"
                value={academicTerm}
                onChange={(e) => setAcademicTerm(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Name
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Role
              </label>
              <input
                type="text"
                value={adminRole}
                onChange={(e) => setAdminRole(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-xs"
            >
              <CheckCircle2 className="h-4 w-4" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Attendance Calculation Rules */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Attendance Calculation Rules</h2>
              <p className="text-xs text-slate-500">All memoized selectors recalculate live</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Minimum Attendance Threshold
                </label>
                <span className="text-sm font-bold text-indigo-600">
                  {preferences.attendanceThreshold}%
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="95"
                value={preferences.attendanceThreshold}
                onChange={(e) => dispatch(setAttendanceThreshold(Number(e.target.value)))}
                className="w-full accent-indigo-600"
              />
            </div>

            <label className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Exclude Internship Placed (PL) from denominator
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Recommended default: students on placement duty are not penalized in regular percentage.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.excludeInternshipFromDenominator}
                onChange={(e) => dispatch(setExcludeInternshipFromDenominator(e.target.checked))}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Count Official Engagement (E) as attended
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Official engagements count toward attended sessions while still shown separately in reports.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.includeOfficialEngagementAsAttended}
                onChange={(e) => dispatch(setIncludeOfficialEngagement(e.target.checked))}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-slate-800">Compact table density</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Reduce vertical padding in student tables to display more rows at once.
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.compactTables}
                onChange={(e) => dispatch(setCompactTables(e.target.checked))}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Persistence & Data Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                State Persistence & Mock API Sync
              </h2>
              <p className="text-xs text-slate-500">
                Durable Redux slices are automatically persisted to LocalStorage (loading/error flags excluded).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleSyncApi}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync via Axios Thunks'}
            </button>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Stored Students</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{studentCount}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Stored Subjects</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{subjectCount}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-[11px] font-semibold uppercase text-slate-500">Attendance Logs</p>
            <p className="text-xl font-bold text-slate-900 mt-0.5">{recordCount}</p>
          </div>
        </div>
      </div>

      {/* Middleware Event Monitor */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-slate-900 text-white">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Middleware Event Log</h2>
            <p className="text-xs text-slate-500">
              Captured automatically by <code className="font-mono text-indigo-600">attendanceMiddleware</code>
            </p>
          </div>
        </div>
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
          {activityLog.map((evt) => (
            <div key={evt.id} className="px-5 py-3 flex items-start justify-between gap-4 hover:bg-slate-50/70">
              <div>
                <p className="font-semibold text-slate-800">{evt.title}</p>
                <p className="text-slate-500 mt-0.5">{evt.description}</p>
              </div>
              <span className="text-[11px] text-slate-400 whitespace-nowrap font-mono">
                {new Date(evt.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
          {activityLog.length === 0 && (
            <p className="px-5 py-8 text-center text-slate-400">No events recorded yet.</p>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemoData}
        title="Reset Demo Data"
        message="Restore the default university demo dataset?"
        detail="This will clear your saved LocalStorage snapshot and replace current students, subjects, attendance records, and preferences with the initial seed records."
        confirmLabel="Reset Data"
        variant="danger"
      />
    </div>
  );
}
