import { createSlice } from '@reduxjs/toolkit';
import { normalizeDateString } from '../../utils/dateUtils';
import { deduplicateAttendanceRecords } from './attendanceUtils';
import {
  fetchAttendanceRecords,
  saveAttendanceBatch,
  updateAttendanceRecordAsync,
} from './attendanceThunks';

const initialState = {
  records: [],
  activityLog: [],
  loading: false,
  saving: false,
  error: null,
  lastSavedAt: null,
  lastActionMessage: null,
};

function upsertRecord(records, incoming) {
  const normalizedDate = normalizeDateString(incoming.date);
  if (!incoming.studentId || !incoming.subjectId || !normalizedDate) {
    return { updated: false, isDuplicateUpdate: false };
  }

  const normalizedIncoming = {
    ...incoming,
    date: normalizedDate,
    updatedAt: incoming.updatedAt || new Date().toISOString(),
  };

  const existingIndex = records.findIndex(
    (r) =>
      r.studentId === normalizedIncoming.studentId &&
      r.subjectId === normalizedIncoming.subjectId &&
      normalizeDateString(r.date) === normalizedDate
  );

  if (existingIndex !== -1) {
    records[existingIndex] = {
      ...records[existingIndex],
      ...normalizedIncoming,
      id: records[existingIndex].id,
    };
    return { updated: true, isDuplicateUpdate: true };
  }

  records.push({
    ...normalizedIncoming,
    id: normalizedIncoming.id || `ATT-${Date.now()}-${records.length + 1}`,
  });
  return { updated: true, isDuplicateUpdate: false };
}

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    // Marks attendance; prevents duplicate (studentId, subjectId, date) entries
    markAttendance(state, action) {
      const payload = action.payload;
      const normalizedDate = normalizeDateString(payload?.date);
      if (!payload?.studentId || !payload?.subjectId || !normalizedDate) {
        state.error = 'Student, subject, and date are required.';
        return;
      }

      const duplicateExists = state.records.some(
        (r) =>
          r.studentId === payload.studentId &&
          r.subjectId === payload.subjectId &&
          normalizeDateString(r.date) === normalizedDate
      );

      if (duplicateExists) {
        // Prevent creating a duplicate record; instruct callers to use updateAttendance
        state.error = `Attendance already marked for ${payload.studentId} on ${normalizedDate}. Use update instead.`;
        return;
      }

      const record = {
        id: payload.id || `ATT-${Date.now()}-${state.records.length + 1}`,
        studentId: payload.studentId,
        subjectId: payload.subjectId,
        department: payload.department || '',
        semester: String(payload.semester || ''),
        section: payload.section || '',
        date: normalizedDate,
        status: payload.status,
        remarks: payload.remarks || '',
        updatedAt: new Date().toISOString(),
      };

      state.records.push(record);
      state.error = null;
      state.lastSavedAt = record.updatedAt;
      state.lastActionMessage = `Marked ${record.studentId} as ${record.status} on ${normalizedDate}.`;
    },

    updateAttendance(state, action) {
      const payload = action.payload;
      if (!payload) return;
      const normalizedDate = normalizeDateString(payload.date);
      const index = payload.id
        ? state.records.findIndex((r) => r.id === payload.id)
        : state.records.findIndex(
            (r) =>
              r.studentId === payload.studentId &&
              r.subjectId === payload.subjectId &&
              normalizeDateString(r.date) === normalizedDate
          );

      if (index === -1) {
        state.error = 'Attendance record not found for update.';
        return;
      }

      state.records[index] = {
        ...state.records[index],
        status: payload.status ?? state.records[index].status,
        remarks: payload.remarks ?? state.records[index].remarks,
        date: normalizedDate || state.records[index].date,
        updatedAt: new Date().toISOString(),
      };
      state.error = null;
      state.lastSavedAt = state.records[index].updatedAt;
      state.lastActionMessage = `Updated attendance for ${state.records[index].studentId}.`;
    },

    changeAttendanceStatus(state, action) {
      const { id, studentId, subjectId, date, status, remarks } = action.payload || {};
      const normalizedDate = normalizeDateString(date);
      const index = id
        ? state.records.findIndex((r) => r.id === id)
        : state.records.findIndex(
            (r) =>
              r.studentId === studentId &&
              r.subjectId === subjectId &&
              normalizeDateString(r.date) === normalizedDate
          );

      if (index !== -1) {
        state.records[index].status = status;
        if (remarks !== undefined) state.records[index].remarks = remarks;
        state.records[index].updatedAt = new Date().toISOString();
        state.lastSavedAt = state.records[index].updatedAt;
        state.error = null;
      }
    },

    markClassAttendance(state, action) {
      const { entries = [], subjectId, date, department, semester, section } = action.payload || {};
      let createdCount = 0;
      let updatedCount = 0;

      entries.forEach((entry) => {
        const res = upsertRecord(state.records, {
          studentId: entry.studentId,
          subjectId,
          department,
          semester: String(semester || ''),
          section,
          date,
          status: entry.status,
          remarks: entry.remarks || '',
        });
        if (res.updated) {
          if (res.isDuplicateUpdate) updatedCount += 1;
          else createdCount += 1;
        }
      });

      state.error = null;
      state.lastSavedAt = new Date().toISOString();
      state.lastActionMessage = `Saved ${createdCount} new and updated ${updatedCount} attendance records.`;
    },

    logActivityEvent(state, action) {
      const event = {
        id: `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        ...action.payload,
      };
      state.activityLog.unshift(event);
      if (state.activityLog.length > 40) {
        state.activityLog = state.activityLog.slice(0, 40);
      }
    },

    clearAttendanceError(state) {
      state.error = null;
    },

    clearAttendanceMessage(state) {
      state.lastActionMessage = null;
    },

    replaceAttendance(state, action) {
      state.records = deduplicateAttendanceRecords(
        Array.isArray(action.payload) ? action.payload : []
      );
      state.loading = false;
      state.saving = false;
      state.error = null;
      state.lastSavedAt = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceRecords.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAttendanceRecords.fulfilled, (state, action) => {
        state.loading = false;
        state.records = deduplicateAttendanceRecords(action.payload || []);
      })
      .addCase(fetchAttendanceRecords.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Unable to load attendance records.';
      })
      .addCase(saveAttendanceBatch.pending, (state) => {
        state.saving = true;
        state.error = null;
        state.lastActionMessage = null;
      })
      .addCase(saveAttendanceBatch.fulfilled, (state, action) => {
        state.saving = false;
        let created = 0;
        let updated = 0;
        const incoming = action.payload?.records || [];
        incoming.forEach((record) => {
          const result = upsertRecord(state.records, record);
          if (result.updated) {
            if (result.isDuplicateUpdate) updated += 1;
            else created += 1;
          }
        });
        state.lastSavedAt = action.payload?.savedAt || new Date().toISOString();
        state.lastActionMessage =
          updated > 0 && created > 0
            ? `Saved ${created} new and updated ${updated} attendance records.`
            : updated > 0
            ? `Updated ${updated} existing attendance record${updated > 1 ? 's' : ''}.`
            : `Recorded attendance for ${created} student${created > 1 ? 's' : ''}.`;
      })
      .addCase(saveAttendanceBatch.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to save attendance.';
      })
      .addCase(updateAttendanceRecordAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateAttendanceRecordAsync.fulfilled, (state, action) => {
        state.saving = false;
        upsertRecord(state.records, action.payload);
        state.lastSavedAt = action.payload.updatedAt;
        state.lastActionMessage = `Updated attendance record for ${action.payload.studentId}.`;
      })
      .addCase(updateAttendanceRecordAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to update attendance record.';
      });
  },
});

export const {
  markAttendance,
  updateAttendance,
  changeAttendanceStatus,
  markClassAttendance,
  logActivityEvent,
  clearAttendanceError,
  clearAttendanceMessage,
  replaceAttendance,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
