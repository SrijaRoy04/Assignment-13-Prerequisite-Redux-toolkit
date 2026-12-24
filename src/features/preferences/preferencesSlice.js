import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_ATTENDANCE_RULES, DEFAULT_THRESHOLD } from '../../utils/constants';

const initialState = {
  attendanceThreshold: DEFAULT_THRESHOLD,
  includeOfficialEngagementAsAttended: DEFAULT_ATTENDANCE_RULES.includeOfficialEngagementAsAttended,
  excludeInternshipFromDenominator: DEFAULT_ATTENDANCE_RULES.excludeInternshipFromDenominator,
  sidebarCollapsed: false,
  compactTables: false,
  institutionName: 'AttendIQ University',
  academicTerm: 'Fall Semester 2026',
  adminName: 'Dr. Elena Rostova',
  adminRole: 'Academic Registrar',
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setAttendanceThreshold(state, action) {
      const value = Number(action.payload);
      if (!Number.isNaN(value)) {
        state.attendanceThreshold = Math.min(100, Math.max(0, Math.round(value)));
      }
    },
    setIncludeOfficialEngagement(state, action) {
      state.includeOfficialEngagementAsAttended = Boolean(action.payload);
    },
    setExcludeInternshipFromDenominator(state, action) {
      state.excludeInternshipFromDenominator = Boolean(action.payload);
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed(state, action) {
      state.sidebarCollapsed = Boolean(action.payload);
    },
    setCompactTables(state, action) {
      state.compactTables = Boolean(action.payload);
    },
    updateInstitutionSettings(state, action) {
      const { institutionName, academicTerm, adminName, adminRole } = action.payload || {};
      if (institutionName !== undefined) state.institutionName = institutionName;
      if (academicTerm !== undefined) state.academicTerm = academicTerm;
      if (adminName !== undefined) state.adminName = adminName;
      if (adminRole !== undefined) state.adminRole = adminRole;
    },
    resetPreferences() {
      return { ...initialState };
    },
  },
});

export const {
  setAttendanceThreshold,
  setIncludeOfficialEngagement,
  setExcludeInternshipFromDenominator,
  toggleSidebar,
  setSidebarCollapsed,
  setCompactTables,
  updateInstitutionSettings,
  resetPreferences,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
