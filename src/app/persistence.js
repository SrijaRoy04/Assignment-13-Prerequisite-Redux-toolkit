import { STORAGE_KEY, STORAGE_SCHEMA_VERSION } from '../utils/constants';
import { getSeedDataset } from '../services/seedData';

function isLocalStorageAvailable() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__attendiq_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely loads persisted Redux state slices from LocalStorage.
 * Excludes temporary loading/error flags and handles corrupted JSON gracefully.
 */
export function loadPersistedState() {
  if (!isLocalStorageAvailable()) return undefined;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.data) {
      return undefined;
    }

    const { students, subjects, attendance, activityLog, preferences } = parsed.data;
    const preloaded = {};

    if (Array.isArray(students)) {
      preloaded.students = {
        items: students,
        loading: false,
        saving: false,
        error: null,
        lastFetchedAt: parsed.savedAt || null,
      };
    }

    if (Array.isArray(subjects)) {
      preloaded.subjects = {
        items: subjects,
        loading: false,
        saving: false,
        error: null,
        lastFetchedAt: parsed.savedAt || null,
      };
    }

    if (Array.isArray(attendance)) {
      preloaded.attendance = {
        records: attendance,
        activityLog: Array.isArray(activityLog) ? activityLog.slice(0, 40) : [],
        loading: false,
        saving: false,
        error: null,
        lastSavedAt: parsed.savedAt || null,
        lastActionMessage: null,
      };
    }

    if (preferences && typeof preferences === 'object') {
      preloaded.preferences = preferences;
    }

    return Object.keys(preloaded).length > 0 ? preloaded : undefined;
  } catch (error) {
    console.warn('[Persistence] Corrupted LocalStorage detected; falling back to defaults.', error);
    return undefined;
  }
}

/**
 * Persists only durable Redux data (students, subjects, attendance, activityLog, preferences).
 * Never persists transient loading or error states.
 */
export function savePersistedState(state) {
  if (!isLocalStorageAvailable() || !state) return false;

  try {
    const snapshot = {
      version: STORAGE_SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      data: {
        students: state.students?.items || [],
        subjects: state.subjects?.items || [],
        attendance: state.attendance?.records || [],
        activityLog: (state.attendance?.activityLog || []).slice(0, 40),
        preferences: state.preferences || {},
      },
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch (error) {
    console.warn('[Persistence] Unable to write to LocalStorage.', error);
    return false;
  }
}

export function clearPersistedState() {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

const PERSIST_TRIGGER_PREFIXES = [
  'students/',
  'subjects/',
  'attendance/',
  'preferences/',
];

const IGNORED_ACTION_SUFFIXES = ['/pending', '/rejected'];
const IGNORED_EXACT_ACTIONS = new Set([
  'students/clearStudentError',
  'subjects/clearSubjectError',
  'attendance/clearAttendanceError',
  'attendance/clearAttendanceMessage',
]);

/**
 * Custom Redux persistence middleware.
 * Automatically persists durable slices after mutating actions.
 */
export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const type = action?.type || '';

  if (
    type &&
    PERSIST_TRIGGER_PREFIXES.some((prefix) => type.startsWith(prefix)) &&
    !IGNORED_ACTION_SUFFIXES.some((suffix) => type.endsWith(suffix)) &&
    !IGNORED_EXACT_ACTIONS.has(type)
  ) {
    savePersistedState(store.getState());
  }

  return result;
};

/**
 * Seeds default preloaded state when LocalStorage is empty so the dashboard
 * renders instantly with realistic academic records on first load.
 */
export function getInitialPreloadedState() {
  const persisted = loadPersistedState();
  if (persisted) return persisted;

  const seed = getSeedDataset();
  return {
    students: {
      items: seed.students,
      loading: false,
      saving: false,
      error: null,
      lastFetchedAt: new Date().toISOString(),
    },
    subjects: {
      items: seed.subjects,
      loading: false,
      saving: false,
      error: null,
      lastFetchedAt: new Date().toISOString(),
    },
    attendance: {
      records: seed.attendance,
      activityLog: [
        {
          id: 'EVT-INIT-1',
          category: 'system',
          severity: 'info',
          title: 'Demo Dataset Loaded',
          description: `Initialized ${seed.students.length} students, ${seed.subjects.length} subjects, and ${seed.attendance.length} attendance records.`,
          timestamp: new Date().toISOString(),
        },
      ],
      loading: false,
      saving: false,
      error: null,
      lastSavedAt: new Date().toISOString(),
      lastActionMessage: null,
    },
  };
}
