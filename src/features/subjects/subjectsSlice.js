import { createSlice } from '@reduxjs/toolkit';
import {
  fetchSubjects,
  createSubjectAsync,
  updateSubjectAsync,
  deleteSubjectAsync,
} from './subjectsThunks';

const initialState = {
  items: [],
  loading: false,
  saving: false,
  error: null,
  lastFetchedAt: null,
};

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState,
  reducers: {
    addSubject(state, action) {
      const payload = action.payload;
      if (!payload || !payload.subjectCode) return;
      const code = payload.subjectCode.trim().toUpperCase();
      const duplicate = state.items.some(
        (s) => s.subjectCode.toLowerCase() === code.toLowerCase()
      );
      if (duplicate) {
        state.error = `Subject code "${code}" already exists.`;
        return;
      }
      state.items.push({
        subjectId: payload.subjectId?.trim() || `SUB-${code}`,
        subjectName: String(payload.subjectName || '').trim(),
        subjectCode: code,
        department: payload.department,
        semester: String(payload.semester),
        assignedSection: payload.assignedSection,
        credits: Number(payload.credits) || 3,
        faculty: String(payload.faculty || '').trim(),
      });
      state.error = null;
    },

    updateSubject(state, action) {
      const payload = action.payload;
      const idx = state.items.findIndex((s) => s.subjectId === payload.subjectId);
      if (idx === -1) {
        state.error = `Subject "${payload.subjectId}" not found.`;
        return;
      }
      const nextCode = String(payload.subjectCode ?? state.items[idx].subjectCode)
        .trim()
        .toUpperCase();
      const duplicate = state.items.some(
        (s) =>
          s.subjectCode.toLowerCase() === nextCode.toLowerCase() &&
          s.subjectId !== payload.subjectId
      );
      if (duplicate) {
        state.error = `Subject code "${nextCode}" already exists.`;
        return;
      }
      state.items[idx] = {
        ...state.items[idx],
        ...payload,
        subjectCode: nextCode,
        subjectName: String(payload.subjectName ?? state.items[idx].subjectName).trim(),
        semester: String(payload.semester ?? state.items[idx].semester),
      };
      state.error = null;
    },

    deleteSubject(state, action) {
      const subjectId = action.payload;
      state.items = state.items.filter((s) => s.subjectId !== subjectId);
      state.error = null;
    },

    clearSubjectError(state) {
      state.error = null;
    },

    replaceSubjects(state, action) {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      state.loading = false;
      state.saving = false;
      state.error = null;
      state.lastFetchedAt = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Unable to load subjects.';
      })
      .addCase(createSubjectAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createSubjectAsync.fulfilled, (state, action) => {
        state.saving = false;
        const exists = state.items.some(
          (s) => s.subjectCode.toLowerCase() === action.payload.subjectCode.toLowerCase()
        );
        if (!exists) {
          state.items.push(action.payload);
        }
      })
      .addCase(createSubjectAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to create subject.';
      })
      .addCase(updateSubjectAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateSubjectAsync.fulfilled, (state, action) => {
        state.saving = false;
        const idx = state.items.findIndex((s) => s.subjectId === action.payload.subjectId);
        if (idx !== -1) {
          state.items[idx] = { ...state.items[idx], ...action.payload };
        }
      })
      .addCase(updateSubjectAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to update subject.';
      })
      .addCase(deleteSubjectAsync.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(deleteSubjectAsync.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter((s) => s.subjectId !== action.payload.subjectId);
      })
      .addCase(deleteSubjectAsync.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || action.error?.message || 'Unable to delete subject.';
      });
  },
});

export const {
  addSubject,
  updateSubject,
  deleteSubject,
  clearSubjectError,
  replaceSubjects,
} = subjectsSlice.actions;

export default subjectsSlice.reducer;
