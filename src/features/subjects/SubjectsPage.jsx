import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Search, Edit2, Trash2, BookOpen, X } from 'lucide-react';
import { DEPARTMENTS, SECTIONS, SEMESTERS } from '../../utils/constants';
import { validateSubjectForm } from '../../utils/validation';
import {
  selectAllSubjects,
  selectFilteredSubjects,
  selectSubjectsError,
  selectSubjectsLoading,
  selectSubjectsSaving,
} from './subjectsSelectors';
import {
  createSubjectAsync,
  deleteSubjectAsync,
  updateSubjectAsync,
} from './subjectsThunks';
import { clearSubjectError } from './subjectsSlice';
import { resetSubjectFilters, setSubjectFilters } from '../filters/filtersSlice';
import {
  selectAttendanceThreshold,
  selectSubjectWiseSummaries,
} from '../attendance/attendanceSelectors';
import PageHeader from '../../components/common/PageHeader';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import LoadingState from '../../components/common/LoadingState';
import ProgressBar from '../../components/common/ProgressBar';
import { useToast } from '../../components/common/ToastContext';

const EMPTY_FORM = {
  subjectName: '',
  subjectCode: '',
  department: DEPARTMENTS[0],
  semester: '3',
  assignedSection: 'A',
  credits: 4,
  faculty: '',
};

export default function SubjectsPage() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const allSubjects = useSelector(selectAllSubjects);
  const filteredSubjects = useSelector(selectFilteredSubjects);
  const subjectSummaries = useSelector(selectSubjectWiseSummaries);
  const loading = useSelector(selectSubjectsLoading);
  const saving = useSelector(selectSubjectsSaving);
  const error = useSelector(selectSubjectsError);
  const threshold = useSelector(selectAttendanceThreshold);
  const filters = useSelector((state) => state.filters);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const summaryMap = useMemo(() => {
    const map = {};
    subjectSummaries.forEach((s) => {
      map[s.subjectId] = s;
    });
    return map;
  }, [subjectSummaries]);

  const openAddModal = () => {
    setEditingSubject(null);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    dispatch(clearSubjectError());
    setFormOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setFormValues({
      subjectName: subject.subjectName,
      subjectCode: subject.subjectCode,
      department: subject.department,
      semester: String(subject.semester),
      assignedSection: subject.assignedSection,
      credits: subject.credits || 3,
      faculty: subject.faculty || '',
    });
    setFormErrors({});
    dispatch(clearSubjectError());
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateSubjectForm(
      formValues,
      allSubjects,
      editingSubject?.subjectId || null
    );
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (editingSubject) {
      const result = await dispatch(
        updateSubjectAsync({
          ...editingSubject,
          ...formValues,
        })
      );
      if (updateSubjectAsync.fulfilled.match(result)) {
        showToast(`Updated ${result.payload.subjectCode}.`, 'success', 'Subject Updated');
        setFormOpen(false);
      } else {
        showToast(result.payload || 'Update failed.', 'error', 'Error');
      }
    } else {
      const result = await dispatch(createSubjectAsync(formValues));
      if (createSubjectAsync.fulfilled.match(result)) {
        showToast(`Created ${result.payload.subjectCode}.`, 'success', 'Subject Added');
        setFormOpen(false);
      } else {
        showToast(result.payload || 'Creation failed.', 'error', 'Error');
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteSubjectAsync(deleteTarget.subjectId));
    if (deleteSubjectAsync.fulfilled.match(result)) {
      showToast(`Deleted ${deleteTarget.subjectCode}.`, 'warning', 'Subject Deleted');
      setDeleteTarget(null);
    } else {
      showToast(result.payload || 'Failed to delete subject.', 'error', 'Error');
    }
  };

  const hasFilters = Boolean(
    filters.subjectSearch || filters.subjectDepartment || filters.subjectSemester
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Subject Management"
        subtitle="Configure courses, unique subject codes, departments, semesters, and assigned sections."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
            {filteredSubjects.length} subjects
          </span>
        }
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-sm shadow-indigo-200"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>
        }
      />

      {error && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={() => dispatch(clearSubjectError())}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.subjectSearch}
              onChange={(e) => dispatch(setSubjectFilters({ subjectSearch: e.target.value }))}
              placeholder="Search by subject name, code, or faculty..."
              className="w-full pl-10 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
            />
          </div>

          <select
            value={filters.subjectDepartment}
            onChange={(e) => dispatch(setSubjectFilters({ subjectDepartment: e.target.value }))}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={filters.subjectSemester}
            onChange={(e) => dispatch(setSubjectFilters({ subjectSemester: e.target.value }))}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => dispatch(resetSubjectFilters())}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <LoadingState label="Loading subjects..." />
        ) : filteredSubjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects found"
            description="Try adjusting your filters or create a new subject."
            action={
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
              >
                Add Subject
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Subject Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Logs</th>
                  <th className="px-4 py-3">Avg Attendance</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredSubjects.map((subject) => {
                  const summary = summaryMap[subject.subjectId];
                  return (
                    <tr key={subject.subjectId} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-white">
                          {subject.subjectCode}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{subject.subjectName}</p>
                        <p className="text-xs text-slate-500">
                          {subject.faculty || 'Faculty unassigned'} · {subject.credits || 3} credits
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                        {subject.department}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                          Sem {subject.semester} · Sec {subject.assignedSection}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600 tabular-nums">
                        {summary?.totalSessions ?? 0}
                      </td>
                      <td className="px-4 py-3.5">
                        <ProgressBar
                          percentage={summary?.percentage ?? null}
                          threshold={threshold}
                          showLabel
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(subject)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                            title="Edit subject"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(subject)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete subject"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingSubject ? 'Edit Subject' : 'Add New Subject'}
        subtitle="Subject codes must be unique across the institution."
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
              form="subject-form"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingSubject ? 'Save Changes' : 'Create Subject'}
            </button>
          </>
        }
      >
        <form id="subject-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Name *
              </label>
              <input
                type="text"
                value={formValues.subjectName}
                onChange={(e) => setFormValues({ ...formValues, subjectName: e.target.value })}
                placeholder="e.g. Artificial Intelligence"
                className={`w-full px-3 py-2 text-sm border rounded-xl focus:outline-none focus:border-indigo-400 ${
                  formErrors.subjectName ? 'border-rose-400' : 'border-slate-200'
                }`}
              />
              {formErrors.subjectName && (
                <p className="text-xs text-rose-600 mt-1">{formErrors.subjectName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                value={formValues.subjectCode}
                onChange={(e) => setFormValues({ ...formValues, subjectCode: e.target.value })}
                placeholder="e.g. CS503"
                className={`w-full px-3 py-2 text-sm border rounded-xl uppercase focus:outline-none focus:border-indigo-400 ${
                  formErrors.subjectCode ? 'border-rose-400' : 'border-slate-200'
                }`}
              />
              {formErrors.subjectCode && (
                <p className="text-xs text-rose-600 mt-1">{formErrors.subjectCode}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department *
              </label>
              <select
                value={formValues.department}
                onChange={(e) => setFormValues({ ...formValues, department: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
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
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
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
                Assigned Section *
              </label>
              <select
                value={formValues.assignedSection}
                onChange={(e) => setFormValues({ ...formValues, assignedSection: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    Section {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Faculty Instructor
              </label>
              <input
                type="text"
                value={formValues.faculty}
                onChange={(e) => setFormValues({ ...formValues, faculty: e.target.value })}
                placeholder="e.g. Dr. Kavita Iyer"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Credits
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={formValues.credits}
                onChange={(e) => setFormValues({ ...formValues, credits: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Subject"
        message={`Delete "${deleteTarget?.subjectCode} — ${deleteTarget?.subjectName}"?`}
        detail="Removing this subject hides it from future attendance marking. Any existing historical attendance entries referencing its ID remain stored in Redux."
        confirmLabel="Delete Subject"
        variant="danger"
        loading={saving}
      />
    </div>
  );
}
