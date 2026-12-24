import { createAsyncThunk } from '@reduxjs/toolkit';
import { studentService } from '../../services/studentService';

export const fetchStudents = createAsyncThunk(
  'students/fetchStudents',
  async (_, { rejectWithValue }) => {
    try {
      return await studentService.fetchStudents();
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch students.');
    }
  }
);

export const createStudentAsync = createAsyncThunk(
  'students/createStudentAsync',
  async (studentData, { getState, rejectWithValue }) => {
    try {
      const existing = getState().students.items;
      const duplicate = existing.find(
        (s) => s.studentId.toLowerCase() === studentData.studentId.trim().toLowerCase()
      );
      if (duplicate) {
        return rejectWithValue(`Student ID "${studentData.studentId}" already exists.`);
      }
      return await studentService.createStudent({
        ...studentData,
        studentId: studentData.studentId.trim().toUpperCase(),
        fullName: studentData.fullName.trim(),
        email: studentData.email.trim().toLowerCase(),
      });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create student.');
    }
  }
);

export const updateStudentAsync = createAsyncThunk(
  'students/updateStudentAsync',
  async (studentData, { rejectWithValue }) => {
    try {
      return await studentService.updateStudent({
        ...studentData,
        fullName: studentData.fullName.trim(),
        email: studentData.email.trim().toLowerCase(),
      });
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update student.');
    }
  }
);

export const deleteStudentAsync = createAsyncThunk(
  'students/deleteStudentAsync',
  async (studentId, { rejectWithValue }) => {
    try {
      return await studentService.deleteStudent(studentId);
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to archive student.');
    }
  }
);
