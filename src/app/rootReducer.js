import { combineReducers } from '@reduxjs/toolkit';
import studentsReducer from '../features/students/studentsSlice';
import attendanceReducer from '../features/attendance/attendanceSlice';
import subjectsReducer from '../features/subjects/subjectsSlice';
import filtersReducer from '../features/filters/filtersSlice';
import preferencesReducer from '../features/preferences/preferencesSlice';

const rootReducer = combineReducers({
  students: studentsReducer,
  attendance: attendanceReducer,
  subjects: subjectsReducer,
  filters: filtersReducer,
  preferences: preferencesReducer,
});

export default rootReducer;
