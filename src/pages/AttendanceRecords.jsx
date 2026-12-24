import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, History, Edit2 } from 'lucide-react';
import {
  ATTENDANCE_STATUS_LIST,
  ATTENDANCE_STATUS_META,
  DEPARTMENTS,
} from '../utils/constants';
import { formatDisplayDate, getTodayDateString } from '../utils/dateUtils';
import { exportToCsv } from '../utils/csvExport';
import { selectAllSubjects } from '../features/subjects/subjectsSelectors';
import { selectFilteredAttendanceRecords } from '../features/attendance/attendanceSelectors';
import { updateAttendanceRecordAsync } from '../features/attendance/attendanceThunks';
import { resetRecordsFilters, setRecordsFilters } from '../features/filters/filtersSlice';
import PageHeader from '../components/common/PageHeader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { AttendanceStatusBadge } from '../components/common/StatusBadge';
import { useToast } from '../components/common/ToastContext';

export default function AttendanceRecords() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const subjects = useSelector(selectAllSubjects);
  const filters = useSelector((state) => state.filters);
  const records = useSelector(selectFilteredAttendanceRecords);

  const [editing, setEditing] = useState(null);
  const [editStatus, setEditStatus] = useState('P');
  const [editRemarks, setEditRemarks] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = records.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openEdit = (record) => {
    setEditing(record);
    setEditStatus(record.status);
    setEditRemarks(record.remarks || '');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    const result = await dispatch(
      updateAttendanceRecordAsync({
        id: editing.id,
        studentId: editing.studentId,
        subjectId: editing.subjectId,
        department: editing.department,
        semester: editing.semester,
        section: editing.section,
        date: editing.date,
        status: editStatus,
        remarks: editRemarks,
      })
    );
    if (updateAttendanceRecordAsync.fulfilled.match(result)) {
      showToast(`Updated ${editing.studentName}'s attendance to ${editStatus}.`, 'success', 'Record Updated');
      setEditing(null);
    } else {
      showToast(result.payload || 'Failed to update record.', 'error');
    }
  };

  const handleExport = () => {
    const file = exportToCsv({
      filename: `attendance_records_${getTodayDateString()}`,
      headers: [
        { label: 'Date', key: 'date' },
        { label: 'Student ID', key: 'studentId' },
        { label: 'Student Name', key: 'studentName' },
        { label: 'Department', key: 'department' },
        { label: 'Semester', key: 'semester' },
        { label: 'Section', key: 'section' },
        { label: 'Subject Code', key: 'subjectCode' },
        { label: 'Subject Name', key: 'subjectName' },
        { label: 'Status Code', key: 'status' },
        { label: 'Status Label', accessor: (r) => ATTENDANCE_STATUS_META[r.status]?.label || r.status },
        { label: 'Remarks', key: 'remarks' },
      ],
      rows: records,
    });
    showToast(`Exported ${records.length} records to ${file}.`, 'success', 'CSV Downloaded');
  };

  const hasFilters = Boolean(
    filters.recordsDate ||
      filters.recordsSubjectId ||
      filters.recordsDepartment ||
      filters.recordsStatus ||
      filters.recordsSearch
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Attendance Records"
        subtitle="Browse, search, audit, and inline-edit individual historical attendance records."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {records.length} records
          </span>
        }
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 shadow-xs"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Export Filtered CSV
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.recordsSearch}
              onChange={(e) => {
                dispatch(setRecordsFilters({ recordsSearch: e.target.value }));
                setPage(1);
              }}
              placeholder="Search student or subject..."
              className="w-full pl-10 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
            />
          </div>

          <input
            type="date"
            value={filters.recordsDate}
            onChange={(e) => {
              dispatch(setRecordsFilters({ recordsDate: e.target.value }));
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          />

          <select
            value={filters.recordsSubjectId}
            onChange={(e) => {
              dispatch(setRecordsFilters({ recordsSubjectId: e.target.value }));
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.subjectId} value={sub.subjectId}>
                {sub.subjectCode} — {sub.subjectName}
              </option>
            ))}
          </select>

          <select
            value={filters.recordsDepartment}
            onChange={(e) => {
              dispatch(setRecordsFilters({ recordsDepartment: e.target.value }));
              setPage(1);
            }}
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
            value={filters.recordsStatus}
            onChange={(e) => {
              dispatch(setRecordsFilters({ recordsStatus: e.target.value }));
              setPage(1);
            }}
            className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-400"
          >
            <option value="">All Statuses</option>
            {ATTENDANCE_STATUS_LIST.map((code) => (
              <option key={code} value={code}>
                {code} — {ATTENDANCE_STATUS_META[code].label}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => {
                dispatch(resetRecordsFilters());
                setPage(1);
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {records.length === 0 ? (
          <EmptyState
            icon={History}
            title="No attendance records match your filters"
            description="Try clearing the date, subject, or status filter."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3 whitespace-nowrap">Date</th>
                    <th className="px-4 py-3 whitespace-nowrap">Student</th>
                    <th className="px-4 py-3 whitespace-nowrap">Subject</th>
                    <th className="px-4 py-3 whitespace-nowrap">Class</th>
                    <th className="px-4 py-3 whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 whitespace-nowrap">Remarks</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {paginated.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-medium text-slate-700">
                        {formatDisplayDate(record.date)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">
                          {record.studentName}
                          {record.studentDeleted && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800">
                              Archived
                            </span>
                          )}
                        </p>
                        <p className="text-xs font-mono text-slate-500">{record.studentId}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-800">{record.subjectCode}</p>
                        <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                          {record.subjectName}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {record.department.split(' ')[0]} · Sem {record.semester}-{record.section}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <AttendanceStatusBadge status={record.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 max-w-[200px] truncate">
                        {record.remarks || '—'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(record)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                          title="Update attendance record"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 bg-slate-50/50">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, records.length)} of{' '}
                <strong>{records.length}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-semibold">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Edit Record Modal */}
      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Update Attendance Record"
        subtitle={
          editing
            ? `${editing.studentName} (${editing.studentId}) · ${editing.subjectCode} · ${formatDisplayDate(editing.date)}`
            : ''
        }
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-record-form"
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
            >
              Save Update
            </button>
          </>
        }
      >
        <form id="edit-record-form" onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Attendance Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ATTENDANCE_STATUS_LIST.map((code) => {
                const meta = ATTENDANCE_STATUS_META[code];
                const active = editStatus === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setEditStatus(code)}
                    className={`px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                      active ? meta.solidBg : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-bold mr-1.5">{code}</span>
                    <span>{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Remarks
            </label>
            <textarea
              rows={3}
              value={editRemarks}
              onChange={(e) => setEditRemarks(e.target.value)}
              placeholder="Optional note or reason for change..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
