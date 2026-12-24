import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Search,
  Download,
  Edit2,
  Trash2,
  Eye,
  RotateCcw,
  ArrowUpDown,
  Users,
  Mail,
  Archive,
  X,
} from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../../utils/constants';
import { validateStudentForm } from '../../utils/validation';
import { exportToCsv } from '../../utils/csvExport';
import { getTodayDateString, formatDisplayDate } from '../../utils/dateUtils';
import {
  selectAllStudents,
  selectFilteredStudents,
  selectStudentsError,
  selectStudentsLoading,
  selectStudentsSaving,
} from './studentsSelectors';
import {
  createStudentAsync,
  deleteStudentAsync,
  updateStudentAsync,
} from './studentsThunks';
import { clearStudentError, restoreStudent } from './studentsSlice';
import {
  resetStudentFilters,
  setShowArchivedStudents,
  setStudentDepartment,
  setStudentSearch,
  setStudentSection,
  setStudentSemester,
} from '../filters/filtersSlice';
import {
  selectAttendanceThreshold,
  selectIndividualStudentAttendance,
  selectStudentAttendanceSummariesMap,
} from '../attendance/attendanceSelectors';
import { formatPercentage } from '../attendance/attendanceUtils';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import ProgressBar from '../../components/common/ProgressBar';
import { AttendanceStatusBadge, HealthBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/ToastContext';

const EMPTY_FORM = {
  studentId: '',
  fullName: '',
  department: DEPARTMENTS[0],
  semester: '3',
  section: 'A',
  email: '',
  phone: '',
};

function StudentProfileModal({ student, onClose, threshold }) {
  const detail = useSelector((state) =>
    student ? selectIndividualStudentAttendance(state, student.studentId) : null
  );
  const subjectsMap = useSelector((state) => {
    const map = {};
    state.subjects.items.forEach((s) => {
      map[s.subjectId] = s;
    });
    return map;
  });

  if (!student || !detail) return null;

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title={student.fullName}
      subtitle={`${student.studentId} · ${student.department} · Sem ${student.semester}-${student.section}`}
      maxWidth="max-w-2xl"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          Close Profile
        </button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="space-y-1 text-xs text-slate-600">
            <p className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {student.email}
            </p>
            <p>Enrolled: {formatDisplayDate(student.enrolledDate)}</p>
            {student.isDeleted && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                Archived Record
              </span>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-slate-500 uppercase">Overall Attendance</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {formatPercentage(detail.overall.percentage)}
            </p>
            <div className="mt-1">
              <HealthBadge percentage={detail.overall.percentage} threshold={threshold} />
            </div>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { label: 'Total', value: detail.overall.totalSessions, cls: 'bg-slate-50 text-slate-800' },
            { label: 'Present', value: detail.overall.present, cls: 'bg-emerald-50 text-emerald-700' },
            { label: 'Absent', value: detail.overall.absent, cls: 'bg-rose-50 text-rose-700' },
            { label: 'Internship', value: detail.overall.internship, cls: 'bg-indigo-50 text-indigo-700' },
            { label: 'Engagement', value: detail.overall.engagement, cls: 'bg-amber-50 text-amber-700' },
          ].map((item) => (
            <div key={item.label} className={`rounded-xl p-3 text-center ${item.cls}`}>
              <p className="text-[11px] font-semibold uppercase opacity-80">{item.label}</p>
              <p className="text-lg font-bold mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Subject Breakdown */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2.5">Subject-wise Breakdown</h3>
          {detail.bySubject.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No attendance records logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {detail.bySubject.map((sub) => (
                <div
                  key={sub.subjectId}
                  className="p-3 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {sub.subjectCode} — {sub.subjectName}
                    </p>
                    <p className="text-xs text-slate-500">
                      P: {sub.present} · A: {sub.absent} · PL: {sub.internship} · E: {sub.engagement}
                    </p>
                  </div>
                  <div className="w-full sm:w-40">
                    <ProgressBar percentage={sub.percentage} threshold={threshold} showLabel />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Records */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-2.5">
            Recent Sessions ({detail.records.length})
          </h3>
          <div className="max-h-52 overflow-y-auto border border-slate-200/80 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 sticky top-0 border-b border-slate-200/70">
                <tr>
                  <th className="px-3 py-2 font-semibold">Date</th>
                  <th className="px-3 py-2 font-semibold">Subject</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {detail.records.slice(0, 20).map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 whitespace-nowrap text-slate-700">
                      {formatDisplayDate(r.date)}
                    </td>
                    <td className="px-3 py-2 text-slate-600">
                      {subjectsMap[r.subjectId]?.subjectCode || r.subjectId}
                    </td>
                    <td className="px-3 py-2">
                      <AttendanceStatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
                {detail.records.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-3 py-6 text-center text-slate-400">
                      No sessions recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function StudentsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const allStudents = useSelector(selectAllStudents);
  const filteredStudents = useSelector(selectFilteredStudents);
  const loading = useSelector(selectStudentsLoading);
  const saving = useSelector(selectStudentsSaving);
  const error = useSelector(selectStudentsError);
  const threshold = useSelector(selectAttendanceThreshold);
  const summariesMap = useSelector(selectStudentAttendanceSummariesMap);
  const filters = useSelector((state) => state.filters);
  const compact = useSelector((state) => state.preferences.compactTables);

  const [sortConfig, setSortConfig] = useState({ key: 'studentId', direction: 'asc' });
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [profileStudent, setProfileStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const sortedStudents = useMemo(() => {
    const list = filteredStudents.map((s) => ({
      ...s,
      attendancePercentage: summariesMap[s.studentId]?.percentage ?? null,
    }));
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (sortConfig.key === 'attendancePercentage') {
        return ((aVal ?? -1) - (bVal ?? -1)) * dir;
      }
      return String(aVal ?? '').localeCompare(String(bVal ?? ''), undefined, { numeric: true }) * dir;
    });
  }, [filteredStudents, sortConfig, summariesMap]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    dispatch(clearStudentError());
    setFormOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormValues({
      studentId: student.studentId,
      fullName: student.fullName,
      department: student.department,
      semester: String(student.semester),
      section: student.section,
      email: student.email,
      phone: student.phone || '',
    });
    setFormErrors({});
    dispatch(clearStudentError());
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(
      formValues,
      allStudents,
      editingStudent?.studentId || null
    );
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (editingStudent) {
      const result = await dispatch(
        updateStudentAsync({
          ...editingStudent,
          ...formValues,
          studentId: editingStudent.studentId,
        })
      );
      if (updateStudentAsync.fulfilled.match(result)) {
        showToast(`Updated ${result.payload.fullName}'s record.`, 'success', 'Student Updated');
        setFormOpen(false);
      } else {
        showToast(result.payload || 'Update failed.', 'error', 'Error');
      }
    } else {
      const result = await dispatch(createStudentAsync(formValues));
      if (createStudentAsync.fulfilled.match(result)) {
        showToast(`Enrolled ${result.payload.fullName} (${result.payload.studentId}).`, 'success', 'Student Added');
        setFormOpen(false);
      } else {
        showToast(result.payload || 'Creation failed.', 'error', 'Error');
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteStudentAsync(deleteTarget.studentId));
    if (deleteStudentAsync.fulfilled.match(result)) {
      showToast(
        `${deleteTarget.fullName} archived. Historical attendance preserved.`,
        'warning',
        'Student Archived'
      );
      setDeleteTarget(null);
    } else {
      showToast(result.payload || 'Failed to archive student.', 'error', 'Error');
    }
  };

  const handleRestore = (student) => {
    dispatch(restoreStudent(student.studentId));
    showToast(`Restored ${student.fullName} to active students.`, 'success', 'Student Restored');
  };

  const handleExportCsv = () => {
    const headers = [
      { label: 'Student ID', key: 'studentId' },
      { label: 'Full Name', key: 'fullName' },
      { label: 'Department', key: 'department' },
      { label: 'Semester', key: 'semester' },
      { label: 'Section', key: 'section' },
      { label: 'Email', key: 'email' },
      { label: 'Status', accessor: (r) => (r.isDeleted ? 'Archived' : 'Active') },
      {
        label: 'Attendance %',
        accessor: (r) => formatPercentage(r.attendancePercentage),
      },
    ];
    const file = exportToCsv({
      filename: `students_${getTodayDateString()}`,
      headers,
      rows: sortedStudents,
    });
    showToast(`Exported ${sortedStudents.length} records to ${file}.`, 'success', 'CSV Downloaded');
  };

  const hasFilters = Boolean(
    filters.studentSearch ||
      filters.studentDepartment ||
      filters.studentSemester ||
      filters.studentSection ||
      filters.showArchivedStudents
  );

  const cellPad = compact ? 'px-4 py-2' : 'px-4 py-3.5';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Student Management"
        subtitle="Manage student enrollments, profiles, academic cohorts, and attendance history."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
            {sortedStudents.length} shown
          </span>
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-xs"
            >
              <Download className="h-4 w-4 text-slate-500" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200"
            >
              <Plus className="h-4 w-4" />
              Add Student
            </button>
          </>
        }
      />

      {error && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => dispatch(clearStudentError())}
            className="text-rose-500 hover:text-rose-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filters Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.studentSearch}
              onChange={(e) => dispatch(setStudentSearch(e.target.value))}
              placeholder="Search by Student ID, name, or email..."
              className="w-full pl-10 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={filters.studentDepartment}
            onChange={(e) => dispatch(setStudentDepartment(e.target.value))}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={filters.studentSemester}
            onChange={(e) => dispatch(setStudentSemester(e.target.value))}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Semesters</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            value={filters.studentSection}
            onChange={(e) => dispatch(setStudentSection(e.target.value))}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Sections</option>
            {SECTIONS.map((sec) => (
              <option key={sec} value={sec}>
                Section {sec}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.showArchivedStudents}
              onChange={(e) => dispatch(setShowArchivedStudents(e.target.checked))}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <Archive className="h-3.5 w-3.5 text-slate-400" />
            Show archived (soft-deleted) students
          </label>

          {hasFilters && (
            <button
              type="button"
              onClick={() => dispatch(resetStudentFilters())}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingState label="Loading students..." />
        ) : sortedStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching students found"
            description="Adjust your search filters or register a new student."
            action={
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                Add New Student
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {[
                    { key: 'studentId', label: 'Student ID' },
                    { key: 'fullName', label: 'Full Name' },
                    { key: 'department', label: 'Department' },
                    { key: 'semester', label: 'Sem / Sec' },
                    { key: 'attendancePercentage', label: 'Attendance' },
                  ].map((col) => (
                    <th key={col.key} className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-slate-800"
                      >
                        {col.label}
                        <ArrowUpDown className="h-3 w-3 opacity-60" />
                      </button>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedStudents.map((student) => (
                  <tr
                    key={student.studentId}
                    className={`transition-colors ${
                      student.isDeleted ? 'bg-amber-50/30 opacity-80' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className={`${cellPad} font-mono text-xs font-semibold text-slate-700 whitespace-nowrap`}>
                      {student.studentId}
                      {student.isDeleted && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-sans text-[10px] font-semibold">
                          Archived
                        </span>
                      )}
                    </td>
                    <td className={cellPad}>
                      <p className="font-semibold text-slate-900">{student.fullName}</p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </td>
                    <td className={`${cellPad} text-xs text-slate-700 whitespace-nowrap`}>
                      {student.department}
                    </td>
                    <td className={`${cellPad} whitespace-nowrap`}>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                        Sem {student.semester} · {student.section}
                      </span>
                    </td>
                    <td className={cellPad}>
                      <ProgressBar
                        percentage={student.attendancePercentage}
                        threshold={threshold}
                        showLabel
                      />
                    </td>
                    <td className={`${cellPad} text-right whitespace-nowrap`}>
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setProfileStudent(student)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="View profile"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {student.isDeleted ? (
                          <button
                            type="button"
                            onClick={() => handleRestore(student)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Restore student"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(student)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              title="Edit student"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(student)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Archive student"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? 'Edit Student Details' : 'Add New Student'}
        subtitle={
          editingStudent
            ? `Updating record for ${editingStudent.studentId}`
            : 'Register a new student in the centralized Redux store.'
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="student-form"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingStudent ? 'Save Changes' : 'Register Student'}
            </button>
          </>
        }
      >
        <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student ID *
              </label>
              <input
                type="text"
                value={formValues.studentId}
                disabled={Boolean(editingStudent)}
                onChange={(e) => setFormValues({ ...formValues, studentId: e.target.value })}
                placeholder="e.g. CS24A099"
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 ${
                  editingStudent ? 'bg-slate-100 text-slate-500 cursor-not-allowed border-slate-200' : 'bg-white border-slate-200 focus:border-indigo-400'
                } ${formErrors.studentId ? 'border-rose-400' : ''}`}
              />
              {formErrors.studentId && (
                <p className="text-xs text-rose-600 mt-1">{formErrors.studentId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={formValues.fullName}
                onChange={(e) => setFormValues({ ...formValues, fullName: e.target.value })}
                placeholder="Enter full name"
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 ${
                  formErrors.fullName ? 'border-rose-400' : 'border-slate-200'
                }`}
              />
              {formErrors.fullName && (
                <p className="text-xs text-rose-600 mt-1">{formErrors.fullName}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              value={formValues.email}
              onChange={(e) => setFormValues({ ...formValues, email: e.target.value })}
              placeholder="student@attendiq.edu"
              className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 ${
                formErrors.email ? 'border-rose-400' : 'border-slate-200'
              }`}
            />
            {formErrors.email && (
              <p className="text-xs text-rose-600 mt-1">{formErrors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department *
              </label>
              <select
                value={formValues.department}
                onChange={(e) => setFormValues({ ...formValues, department: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-400"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Semester *
              </label>
              <select
                value={formValues.semester}
                onChange={(e) => setFormValues({ ...formValues, semester: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-400"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Section *
              </label>
              <select
                value={formValues.section}
                onChange={(e) => setFormValues({ ...formValues, section: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-indigo-400"
              >
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    Section {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone (Optional)
            </label>
            <input
              type="text"
              value={formValues.phone}
              onChange={(e) => setFormValues({ ...formValues, phone: e.target.value })}
              placeholder="+91 98201 00000"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
            />
          </div>
        </form>
      </Modal>

      {/* Profile Modal */}
      <StudentProfileModal
        student={profileStudent}
        onClose={() => setProfileStudent(null)}
        threshold={threshold}
      />

      {/* Safe Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Archive Student Record"
        message={`Are you sure you want to archive ${deleteTarget?.fullName} (${deleteTarget?.studentId})?`}
        detail="To protect data integrity, this student will be soft-deleted. All historical attendance reports and session logs will remain intact, and you can restore the student anytime."
        confirmLabel="Archive Student"
        variant="warning"
        loading={saving}
      />
    </div>
  );
}
