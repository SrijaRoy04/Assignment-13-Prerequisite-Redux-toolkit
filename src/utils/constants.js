export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics',
  'Mechanical',
];

export const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export const SECTIONS = ['A', 'B', 'C'];

export const ATTENDANCE_STATUS = {
  PRESENT: 'P',
  ABSENT: 'A',
  INTERNSHIP: 'PL',
  ENGAGEMENT: 'E',
};

export const ATTENDANCE_STATUS_META = {
  P: {
    code: 'P',
    label: 'Present',
    shortLabel: 'Present',
    color: '#059669',
    bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    solidBg: 'bg-emerald-600 text-white border-emerald-600',
    dotClass: 'bg-emerald-500',
  },
  A: {
    code: 'A',
    label: 'Absent',
    shortLabel: 'Absent',
    color: '#e11d48',
    bgClass: 'bg-rose-50 text-rose-700 border-rose-200',
    solidBg: 'bg-rose-600 text-white border-rose-600',
    dotClass: 'bg-rose-500',
  },
  PL: {
    code: 'PL',
    label: 'Internship Placed',
    shortLabel: 'Internship',
    color: '#4f46e5',
    bgClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    solidBg: 'bg-indigo-600 text-white border-indigo-600',
    dotClass: 'bg-indigo-500',
  },
  E: {
    code: 'E',
    label: 'Official Engagement',
    shortLabel: 'Engagement',
    color: '#d97706',
    bgClass: 'bg-amber-50 text-amber-700 border-amber-200',
    solidBg: 'bg-amber-500 text-white border-amber-500',
    dotClass: 'bg-amber-500',
  },
};

export const ATTENDANCE_STATUS_LIST = ['P', 'A', 'PL', 'E'];

export const DEFAULT_ATTENDANCE_RULES = {
  includeOfficialEngagementAsAttended: true,
  excludeInternshipFromDenominator: true,
};

export const DEFAULT_THRESHOLD = 45;

export const STORAGE_KEY = 'attendiq_redux_state_v1';
export const STORAGE_SCHEMA_VERSION = 1;
