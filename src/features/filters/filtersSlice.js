import { createSlice } from '@reduxjs/toolkit';
import { getCurrentMonthString, getTodayDateString } from '../../utils/dateUtils';

const initialState = {
  studentSearch: '',
  studentDepartment: '',
  studentSemester: '',
  studentSection: '',
  showArchivedStudents: false,

  subjectSearch: '',
  subjectDepartment: '',
  subjectSemester: '',

  reportType: 'daily', // daily | monthly | student | subject | semester | range
  reportStudentId: '',
  reportSubjectId: '',
  reportDepartment: '',
  reportSemester: '',
  reportSection: '',
  reportDate: getTodayDateString(),
  reportMonth: getCurrentMonthString(),
  reportStartDate: '2026-10-01',
  reportEndDate: getTodayDateString(),

  lowAttendanceDepartment: '',
  lowAttendanceSemester: '',
  lowAttendanceSection: '',
  lowAttendanceSubjectId: '',

  recordsDate: '',
  recordsSubjectId: '',
  recordsDepartment: '',
  recordsStatus: '',
  recordsSearch: '',
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setStudentSearch(state, action) {
      state.studentSearch = action.payload;
    },
    setStudentDepartment(state, action) {
      state.studentDepartment = action.payload;
    },
    setStudentSemester(state, action) {
      state.studentSemester = action.payload;
    },
    setStudentSection(state, action) {
      state.studentSection = action.payload;
    },
    setShowArchivedStudents(state, action) {
      state.showArchivedStudents = Boolean(action.payload);
    },
    resetStudentFilters(state) {
      state.studentSearch = '';
      state.studentDepartment = '';
      state.studentSemester = '';
      state.studentSection = '';
      state.showArchivedStudents = false;
    },

    setSubjectFilters(state, action) {
      Object.assign(state, action.payload);
    },
    resetSubjectFilters(state) {
      state.subjectSearch = '';
      state.subjectDepartment = '';
      state.subjectSemester = '';
    },

    setReportFilters(state, action) {
      Object.assign(state, action.payload);
    },
    resetReportFilters(state) {
      state.reportStudentId = '';
      state.reportSubjectId = '';
      state.reportDepartment = '';
      state.reportSemester = '';
      state.reportSection = '';
      state.reportDate = getTodayDateString();
      state.reportMonth = getCurrentMonthString();
      state.reportStartDate = '2026-10-01';
      state.reportEndDate = getTodayDateString();
    },

    setLowAttendanceFilters(state, action) {
      Object.assign(state, action.payload);
    },
    resetLowAttendanceFilters(state) {
      state.lowAttendanceDepartment = '';
      state.lowAttendanceSemester = '';
      state.lowAttendanceSection = '';
      state.lowAttendanceSubjectId = '';
    },

    setRecordsFilters(state, action) {
      Object.assign(state, action.payload);
    },
    resetRecordsFilters(state) {
      state.recordsDate = '';
      state.recordsSubjectId = '';
      state.recordsDepartment = '';
      state.recordsStatus = '';
      state.recordsSearch = '';
    },

    resetAllFilters() {
      return { ...initialState };
    },
  },
});

export const {
  setStudentSearch,
  setStudentDepartment,
  setStudentSemester,
  setStudentSection,
  setShowArchivedStudents,
  resetStudentFilters,
  setSubjectFilters,
  resetSubjectFilters,
  setReportFilters,
  resetReportFilters,
  setLowAttendanceFilters,
  resetLowAttendanceFilters,
  setRecordsFilters,
  resetRecordsFilters,
  resetAllFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;
