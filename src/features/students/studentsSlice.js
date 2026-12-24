import { createSlice } from '@reduxjs/toolkit';
import {
  fetchStudents,
  createStudentAsync,
  updateStudentAsync,
  deleteStudentAsync,
} from './studentsThunks';

const initialState = {
  items: [],
  loading: false,
  saving: false,
  error: null,
  lastFetchedAt: null,
};

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    addStudent(state, action) {
      const payload = action.payload;
      if (!payload || !payload.studentId) return;
      const normalizedId = payload.studentId.trim().toUpperCase();
      const exists = state.items.some(
        (s) => s.studentId.toLowerCase() === normalizedId.toLowerCase()
      );
      if (exists) {
        state.error = `Student ID "${normalizedId}" already exists.`;
        return;
      }
      state.items.push({
        studentId: normalizedId,
        fullName: String(payload.fullName || '').trim(),
        department: payload.department,
        semester: String(payload.semester),
        section: payload.section,
        email: String(payload.email || '').trim().toLowerCase(),
        phone: payload.phone || '',
        enrolledDate: payload.enrolledDate || new Date().toISOString().slice(0, 10),
        isDeleted: false,
        deletedAt: null,
      });
      state.error = null;
    },

    updateStudent(state, action) {
      const payload = action.payload;
      const index = state.items.findIndex((s) => s.studentId === payload.studentId);
      if (index === -1) {
        state.error = `Student "${payload.studentId}" not found.`;
        return;
      }
      state.items[index] = {
        ...state.items[index],
        ...payload,
        fullName: String(payload.fullName ?? state.items[index].fullName).trim(),
        email: String(payload.email ?? state.items[index].email).trim().toLowerCase(),
        semester: String(payload.semester ?? state.items[index].semester),
      };
      state.error = null;
    },

    // Soft deletion preserves historical attendance integrity
    deleteStudent(state, action) {
      const studentId = typeof action.payload === 'string' ? action.payload : action.payload?.studentId;
      const index = state.items.findIndex((s) => s.studentId === studentId);
      if (index !== -1) {
        state.items[index].isDeleted = true;
        state.items[index].deletedAt = action.payload?.deletedAt || new Date().toISOString();
      }
      state.error = null;
    },

    restoreStudent(state, action) {
      const studentId = action.payload;
      const index = state.items.findIndex((s) => s.studentId === studentId);
      if (index !== -1) {
        state.items[index].isDeleted = false;
        state.items[index].deletedAt = null;
      }
    },

    clearStudentError(state) {
      state.error = null;
    },

    replaceStudents(state, action) {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      state.loading = false;
      state.saving = false;
      state.error = null;
      state.lastFetchedAt = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Unable to load students.';
      })
      .addCase(createStudentAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createStudentAsync.fulfilled, (state, action) => {
        state.saving = false;
        const exists = state.items.some(
          (s) => s.studentId.toLowerCase() === action.payload.studentId.toLowerCase()
        );
        if (!exists) {
          state.items.push(action.payload);
        }
      })
      .addCase(createStudentAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to create student.';
      })
      .addCase(updateStudentAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateStudentAsync.fulfilled, (state, action) => {
        state.saving = false;
        const idx = state.items.findIndex((s) => s.studentId === action.payload.studentId);
        if (idx !== -1) {
          state.items[idx] = { ...state.items[idx], ...action.payload };
        }
      })
      .addCase(updateStudentAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to update student.';
      })
      .addCase(deleteStudentAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(deleteStudentAsync.fulfilled, (state, action) => {
        state.saving = false;
        const idx = state.items.findIndex((s) => s.studentId === action.payload.studentId);
        if (idx !== -1) {
          state.items[idx].isDeleted = true;
          state.items[idx].deletedAt = action.payload.deletedAt;
        }
      })
      .addCase(deleteStudentAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to archive student.';
      });
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
  restoreStudent,
  clearStudentError,
  replaceStudents,
} = studentsSlice.actions;

export default studentsSlice.reducer;
