import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  CheckCheck,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Users,
  Info,
} from 'lucide-react';
import {
  ATTENDANCE_STATUS_LIST,
  ATTENDANCE_STATUS_META,
  DEPARTMENTS,
  SECTIONS,
  SEMESTERS,
} from '../../utils/constants';
import { formatDisplayDate, getTodayDateString } from '../../utils/dateUtils';
import { selectAllSubjects } from '../subjects/subjectsSelectors';
import { selectStudentsForClass } from '../students/studentsSelectors';
import {
  selectAttendanceError,
  selectAttendanceMapForDateAndSubject,
  selectAttendanceSaving,
} from './attendanceSelectors';
import { saveAttendanceBatch } from './attendanceThunks';
import { clearAttendanceError } from './attendanceSlice';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { AttendanceStatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';

export default function AttendancePage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const subjects = useSelector(selectAllSubjects);
  const saving = useSelector(selectAttendanceSaving);
  const error = useSelector(selectAttendanceError);

  const defaultSubject = subjects[0];

  const [date, setDate] = useState(getTodayDateString());
  const [department, setDepartment] = useState(defaultSubject?.department || DEPARTMENTS[0]);
  const [semester, setSemester] = useState(defaultSubject?.semester || '3');
  const [section, setSection] = useState(defaultSubject?.assignedSection || 'A');
  const [subjectId, setSubjectId] = useState(defaultSubject?.subjectId || '');

  // Local draft map: { [studentId]: { status, remarks } }
  const [draft, setDraft] = useState({});
  const [partialDialogOpen, setPartialDialogOpen] = useState(false);

  const matchingSubjects = useMemo(
    () =>
      subjects.filter(
        (s) =>
          s.department === department &&
          String(s.semester) === String(semester) &&
          s.assignedSection === section
      ),
    [subjects, department, semester, section]
  );

  // Keep subjectId synced if class changes
  useEffect(() => {
    if (matchingSubjects.length > 0 && !matchingSubjects.some((s) => s.subjectId === subjectId)) {
      setSubjectId(matchingSubjects[0].subjectId);
    } else if (matchingSubjects.length === 0) {
      setSubjectId('');
    }
  }, [matchingSubjects, subjectId]);

  const classParams = useMemo(
    () => ({ department, semester, section }),
    [department, semester, section]
  );
  const classStudents = useSelector((state) => selectStudentsForClass(state, classParams));

  const queryParams = useMemo(() => ({ date, subjectId }), [date, subjectId]);
  const existingMap = useSelector((state) =>
    selectAttendanceMapForDateAndSubject(state, queryParams)
  );

  const hasExistingRecords = useMemo(
    () => classStudents.some((s) => Boolean(existingMap[s.studentId])),
    [classStudents, existingMap]
  );

  // Hydrate draft whenever date, subject, or class changes
  useEffect(() => {
    const nextDraft = {};
    classStudents.forEach((student) => {
      const existing = existingMap[student.studentId];
      if (existing) {
        nextDraft[student.studentId] = {
          status: existing.status,
          remarks: existing.remarks || '',
        };
      }
    });
    setDraft(nextDraft);
  }, [date, subjectId, department, semester, section, classStudents, existingMap]);

  const counts = useMemo(() => {
    const tally = { P: 0, A: 0, PL: 0, E: 0, unmarked: 0 };
    classStudents.forEach((s) => {
      const st = draft[s.studentId]?.status;
      if (st && tally[st] !== undefined) tally[st] += 1;
      else tally.unmarked += 1;
    });
    return tally;
  }, [classStudents, draft]);

  const setStudentStatus = (studentId, status) => {
    setDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        status,
      },
    }));
  };

  const setStudentRemarks = (studentId, remarks) => {
    setDraft((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        remarks,
      },
    }));
  };

  const handleMarkAllPresent = () => {
    const updated = {};
    classStudents.forEach((student) => {
      updated[student.studentId] = {
        status: 'P',
        remarks: draft[student.studentId]?.remarks || '',
      };
    });
    setDraft(updated);
    showToast(`Marked all ${classStudents.length} students as Present (unsaved).`, 'info');
  };

  const handleResetDraft = () => {
    const reset = {};
    classStudents.forEach((student) => {
      const existing = existingMap[student.studentId];
      if (existing) {
        reset[student.studentId] = {
          status: existing.status,
          remarks: existing.remarks || '',
        };
      }
    });
    setDraft(reset);
  };

  const executeSave = async (allowPartial = false) => {
    const entries = classStudents
      .filter((s) => Boolean(draft[s.studentId]?.status))
      .map((s) => ({
        studentId: s.studentId,
        status: draft[s.studentId].status,
        remarks: draft[s.studentId].remarks || '',
      }));

    if (entries.length === 0) {
      showToast('Please mark attendance for at least one student before saving.', 'warning');
      return;
    }

    if (!allowPartial && counts.unmarked > 0) {
      setPartialDialogOpen(true);
      return;
    }

    const result = await dispatch(
      saveAttendanceBatch({
        date,
        subjectId,
        department,
        semester,
        section,
        entries,
      })
    );

    if (saveAttendanceBatch.fulfilled.match(result)) {
      showToast(
        hasExistingRecords
          ? `Updated attendance for ${entries.length} student(s) on ${formatDisplayDate(date)}.`
          : `Saved attendance for ${entries.length} student(s) on ${formatDisplayDate(date)}.`,
        'success',
        hasExistingRecords ? 'Attendance Updated' : 'Attendance Saved'
      );
      setPartialDialogOpen(false);
    } else {
      showToast(result.payload || 'Failed to save attendance.', 'error', 'Save Failed');
    }
  };

  const selectedSubject = subjects.find((s) => s.subjectId === subjectId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mark Attendance"
        subtitle="Select a class, date, and subject to record or update P, A, PL, and E statuses."
        badge={
          hasExistingRecords ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              <RefreshCw className="h-3 w-3" />
              Update Mode
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              New Session
            </span>
          )
        }
        actions={
          classStudents.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleMarkAllPresent}
                disabled={saving}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors"
              >
                <CheckCheck className="h-4 w-4" />
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => executeSave(false)}
                disabled={saving || !subjectId}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving
                  ? 'Saving...'
                  : hasExistingRecords
                  ? 'Update Attendance'
                  : 'Save Attendance'}
              </button>
            </>
          )
        }
      />

      {error && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => dispatch(clearAttendanceError())}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Selection Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
            >
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Section
            </label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  Section {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              disabled={matchingSubjects.length === 0}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400 disabled:opacity-60"
            >
              {matchingSubjects.length === 0 ? (
                <option value="">No subject for class</option>
              ) : (
                matchingSubjects.map((sub) => (
                  <option key={sub.subjectId} value={sub.subjectId}>
                    {sub.subjectCode} — {sub.subjectName}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Duplicate Prevention Banner */}
        {hasExistingRecords && selectedSubject && (
          <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-xs text-amber-800">
            <Info className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">
                Existing attendance found for {selectedSubject.subjectCode} on {formatDisplayDate(date)}.
              </p>
              <p className="mt-0.5 text-amber-700">
                To prevent duplicate records, saving will update the existing entries in Redux rather than creating duplicates.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Live Pre-Save Summary Strip */}
      {classStudents.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Present (P)', count: counts.P, cls: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
            { label: 'Absent (A)', count: counts.A, cls: 'bg-rose-50 border-rose-200 text-rose-700' },
            { label: 'Internship (PL)', count: counts.PL, cls: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
            { label: 'Engagement (E)', count: counts.E, cls: 'bg-amber-50 border-amber-200 text-amber-700' },
            { label: 'Unmarked', count: counts.unmarked, cls: 'bg-white border-slate-200 text-slate-600' },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-xl border px-4 py-3 flex items-center justify-between ${item.cls}`}
            >
              <span className="text-xs font-semibold">{item.label}</span>
              <span className="text-lg font-bold tabular-nums">{item.count}</span>
            </div>
          ))}
        </div>
      )}

      {/* Attendance Marking Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {!subjectId ? (
          <EmptyState
            icon={ClipboardCheck}
            title="No subject assigned to this class"
            description={`No subjects match ${department}, Semester ${semester}, Section ${section}. Please choose another class or create a subject first.`}
          />
        ) : classStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students registered in this class"
            description={`There are no active students enrolled in ${department}, Semester ${semester}, Section ${section}.`}
          />
        ) : (
          <>
            <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/50">
              <p className="text-xs font-semibold text-slate-600">
                {selectedSubject?.subjectCode} · {selectedSubject?.subjectName} · {classStudents.length} Students
              </p>
              <button
                type="button"
                onClick={handleResetDraft}
                className="text-xs font-semibold text-slate-500 hover:text-indigo-600"
              >
                Reset unsaved changes
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3 whitespace-nowrap">Student ID</th>
                    <th className="px-4 py-3 whitespace-nowrap">Student Name</th>
                    <th className="px-4 py-3 whitespace-nowrap">Current Status</th>
                    <th className="px-4 py-3 whitespace-nowrap">Mark Attendance</th>
                    <th className="px-4 py-3 whitespace-nowrap">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {classStudents.map((student) => {
                    const selectedStatus = draft[student.studentId]?.status || '';
                    const remarks = draft[student.studentId]?.remarks || '';
                    const existing = existingMap[student.studentId];

                    return (
                      <tr key={student.studentId} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                          {student.studentId}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <p className="font-semibold text-slate-900">{student.fullName}</p>
                          <p className="text-[11px] text-slate-500">{student.email}</p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <AttendanceStatusBadge status={selectedStatus || existing?.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="inline-flex items-center gap-1.5" role="group" aria-label={`Attendance for ${student.fullName}`}>
                            {ATTENDANCE_STATUS_LIST.map((code) => {
                              const meta = ATTENDANCE_STATUS_META[code];
                              const active = selectedStatus === code;
                              return (
                                <button
                                  key={code}
                                  type="button"
                                  title={meta.label}
                                  onClick={() => setStudentStatus(student.studentId, code)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                    active
                                      ? `${meta.solidBg} shadow-xs scale-[1.02]`
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                  }`}
                                >
                                  {code}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 min-w-[180px]">
                          <input
                            type="text"
                            value={remarks}
                            onChange={(e) => setStudentRemarks(student.studentId, e.target.value)}
                            placeholder="Optional note..."
                            className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-indigo-400"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer Save Bar */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                <span>
                  <strong className="text-slate-900">{classStudents.length - counts.unmarked}</strong> /{' '}
                  {classStudents.length} marked
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-500">
                  P: Present · A: Absent · PL: Internship Placed · E: Official Engagement
                </span>
              </div>
              <button
                type="button"
                onClick={() => executeSave(false)}
                disabled={saving || !subjectId}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving
                  ? 'Saving...'
                  : hasExistingRecords
                  ? 'Update Existing Attendance'
                  : 'Save Attendance'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Incomplete Attendance Warning Dialog */}
      <ConfirmDialog
        isOpen={partialDialogOpen}
        onClose={() => setPartialDialogOpen(false)}
        onConfirm={() => executeSave(true)}
        title="Incomplete Attendance Sheet"
        message={`${counts.unmarked} student(s) have not been marked yet.`}
        detail="By default, AttendIQ prevents saving incomplete attendance. Would you like to explicitly save partial attendance for only the marked students?"
        confirmLabel="Save Partial Attendance"
        variant="warning"
        loading={saving}
      />
    </div>
  );
}
