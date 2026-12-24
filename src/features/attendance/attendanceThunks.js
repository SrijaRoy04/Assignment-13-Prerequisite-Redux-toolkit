import { createAsyncThunk } from '@reduxjs/toolkit';
import { attendanceService } from '../../services/attendanceService';
import { normalizeDateString } from '../../utils/dateUtils';

export const fetchAttendanceRecords = createAsyncThunk(
  'attendance/fetchAttendanceRecords',
  async (_, { rejectWithValue }) => {
    try {
      return await attendanceService.fetchAttendanceRecords();
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load attendance records.');
    }
  }
);

export const saveAttendanceBatch = createAsyncThunk(
  'attendance/saveAttendanceBatch',
  async (payload, { getState, rejectWithValue }) => {
    try {
      if (!payload?.subjectId || !payload?.date) {
        return rejectWithValue('Date and subject are required to save attendance.');
      }
      if (!Array.isArray(payload.entries) || payload.entries.length === 0) {
        return rejectWithValue('No attendance entries selected.');
      }

      const normalizedDate = normalizeDateString(payload.date);
      const existingRecords = getState().attendance.records;

      // Reject accidental duplicate batch creation if mode is strictly 'create'
      if (payload.preventOverwrite) {
        const hasDuplicate = payload.entries.some((entry) =>
          existingRecords.some(
            (r) =>
              r.studentId === entry.studentId &&
              r.subjectId === payload.subjectId &&
              normalizeDateString(r.date) === normalizedDate
          )
        );
        if (hasDuplicate) {
          return rejectWithValue(
            'Attendance already exists for this class and date. Please use Update Existing Attendance.'
          );
        }
      }

      const preparedEntries = payload.entries.map((entry) => {
        const existing = existingRecords.find(
          (r) =>
            r.studentId === entry.studentId &&
            r.subjectId === payload.subjectId &&
            normalizeDateString(r.date) === normalizedDate
        );
        return {
          ...entry,
          id: existing?.id || entry.id,
        };
      });

      return await attendanceService.saveAttendanceBatch({
        ...payload,
        date: normalizedDate,
        entries: preparedEntries,
      });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to save attendance records.');
    }
  }
);

export const updateAttendanceRecordAsync = createAsyncThunk(
  'attendance/updateAttendanceRecordAsync',
  async (record, { rejectWithValue }) => {
    try {
      return await attendanceService.updateAttendanceRecord(record);
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update attendance record.');
    }
  }
);
