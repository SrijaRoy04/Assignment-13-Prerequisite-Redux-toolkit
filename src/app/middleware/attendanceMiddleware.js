import { logActivityEvent } from '../../features/attendance/attendanceSlice';

const MONITORED_ACTIONS = {
  'students/addStudent': (action) => ({
    category: 'student',
    severity: 'info',
    title: 'Student Added',
    description: `Registered ${action.payload?.fullName || action.payload?.studentId} (${action.payload?.studentId}).`,
  }),
  'students/createStudentAsync/fulfilled': (action) => ({
    category: 'student',
    severity: 'success',
    title: 'Student Enrolled',
    description: `Added ${action.payload?.fullName} (${action.payload?.studentId}) to ${action.payload?.department}.`,
  }),
  'students/updateStudent': (action) => ({
    category: 'student',
    severity: 'info',
    title: 'Student Updated',
    description: `Updated profile for ${action.payload?.fullName || action.payload?.studentId}.`,
  }),
  'students/updateStudentAsync/fulfilled': (action) => ({
    category: 'student',
    severity: 'info',
    title: 'Student Updated',
    description: `Saved changes for ${action.payload?.fullName} (${action.payload?.studentId}).`,
  }),
  'students/deleteStudent': (action) => ({
    category: 'student',
    severity: 'warning',
    title: 'Student Archived',
    description: `Soft-deleted student ${typeof action.payload === 'string' ? action.payload : action.payload?.studentId}. Historical records preserved.`,
  }),
  'students/deleteStudentAsync/fulfilled': (action) => ({
    category: 'student',
    severity: 'warning',
    title: 'Student Archived',
    description: `Archived student ${action.payload?.studentId}. Historical attendance preserved.`,
  }),
  'subjects/createSubjectAsync/fulfilled': (action) => ({
    category: 'subject',
    severity: 'success',
    title: 'Subject Created',
    description: `Added ${action.payload?.subjectCode} — ${action.payload?.subjectName}.`,
  }),
  'subjects/updateSubjectAsync/fulfilled': (action) => ({
    category: 'subject',
    severity: 'info',
    title: 'Subject Updated',
    description: `Updated ${action.payload?.subjectCode} — ${action.payload?.subjectName}.`,
  }),
  'subjects/deleteSubjectAsync/fulfilled': (action) => ({
    category: 'subject',
    severity: 'warning',
    title: 'Subject Removed',
    description: `Removed subject ${action.payload?.subjectId}.`,
  }),
  'attendance/markAttendance': (action) => ({
    category: 'attendance',
    severity: 'success',
    title: 'Attendance Marked',
    description: `Marked ${action.payload?.studentId} as ${action.payload?.status} on ${action.payload?.date}.`,
  }),
  'attendance/updateAttendance': (action) => ({
    category: 'attendance',
    severity: 'info',
    title: 'Attendance Updated',
    description: `Updated status to ${action.payload?.status} for ${action.payload?.studentId}.`,
  }),
  'attendance/saveAttendanceBatch/fulfilled': (action) => ({
    category: 'attendance',
    severity: 'success',
    title: 'Class Attendance Saved',
    description: `Saved ${action.payload?.records?.length || 0} records for ${action.payload?.date} (${action.payload?.department} Sem ${action.payload?.semester}-${action.payload?.section}).`,
  }),
  'preferences/setAttendanceThreshold': (action) => ({
    category: 'preference',
    severity: 'info',
    title: 'Threshold Changed',
    description: `Minimum attendance threshold set to ${action.payload}%.`,
  }),
};

/**
 * Custom middleware that monitors attendance updates, student/subject CRUD events,
 * and rejected async API requests, recording them to the Redux activity log.
 */
const attendanceMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  if (!action?.type || action.type === 'attendance/logActivityEvent') {
    return result;
  }

  // Record monitored CRUD and attendance events
  const eventBuilder = MONITORED_ACTIONS[action.type];
  if (eventBuilder) {
    const event = eventBuilder(action);
    store.dispatch(logActivityEvent(event));
    return result;
  }

  // Monitor async thunk failures
  if (action.type.endsWith('/rejected')) {
    store.dispatch(
      logActivityEvent({
        category: 'error',
        severity: 'error',
        title: 'API Request Failed',
        description: `${action.type}: ${action.payload || action.error?.message || 'Unknown error'}`,
      })
    );
  }

  return result;
};

export default attendanceMiddleware;
