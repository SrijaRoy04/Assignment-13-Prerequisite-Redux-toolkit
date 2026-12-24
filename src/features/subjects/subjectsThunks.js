import { createAsyncThunk } from '@reduxjs/toolkit';
import { subjectService } from '../../services/subjectService';

export const fetchSubjects = createAsyncThunk(
  'subjects/fetchSubjects',
  async (_, { rejectWithValue }) => {
    try {
      return await subjectService.fetchSubjects();
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to load subjects.');
    }
  }
);

export const createSubjectAsync = createAsyncThunk(
  'subjects/createSubjectAsync',
  async (subjectData, { getState, rejectWithValue }) => {
    try {
      const existing = getState().subjects.items;
      const code = subjectData.subjectCode.trim().toUpperCase();
      const duplicate = existing.find((s) => s.subjectCode.toLowerCase() === code.toLowerCase());
      if (duplicate) {
        return rejectWithValue(`Subject code "${code}" already exists.`);
      }
      const subjectId = subjectData.subjectId?.trim() || `SUB-${code}`;
      return await subjectService.createSubject({
        ...subjectData,
        subjectId,
        subjectCode: code,
        subjectName: subjectData.subjectName.trim(),
        semester: String(subjectData.semester),
      });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create subject.');
    }
  }
);

export const updateSubjectAsync = createAsyncThunk(
  'subjects/updateSubjectAsync',
  async (subjectData, { getState, rejectWithValue }) => {
    try {
      const existing = getState().subjects.items;
      const code = subjectData.subjectCode.trim().toUpperCase();
      const duplicate = existing.find(
        (s) =>
          s.subjectCode.toLowerCase() === code.toLowerCase() &&
          s.subjectId !== subjectData.subjectId
      );
      if (duplicate) {
        return rejectWithValue(`Subject code "${code}" already exists.`);
      }
      return await subjectService.updateSubject({
        ...subjectData,
        subjectCode: code,
        subjectName: subjectData.subjectName.trim(),
        semester: String(subjectData.semester),
      });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update subject.');
    }
  }
);

export const deleteSubjectAsync = createAsyncThunk(
  'subjects/deleteSubjectAsync',
  async (subjectId, { rejectWithValue }) => {
    try {
      return await subjectService.deleteSubject(subjectId);
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to delete subject.');
    }
  }
);
