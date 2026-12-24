import { describe, it, expect } from 'vitest';
import reducer, {
  markAttendance,
  updateAttendance,
  changeAttendanceStatus,
  markClassAttendance,
} from '../../features/attendance/attendanceSlice';

const emptyState = {
  records: [],
  activityLog: [],
  loading: false,
  saving: false,
  error: null,
  lastSavedAt: null,
  lastActionMessage: null,
};

describe('attendanceSlice reducers', () => {
  it('marks attendance for a student, subject, and date', () => {
    const next = reducer(
      emptyState,
      markAttendance({
        studentId: 'CS24A001',
        subjectId: 'SUB-CS301',
        department: 'Computer Science',
        semester: '3',
        section: 'A',
        date: '2026-12-24',
        status: 'P',
      })
    );
    expect(next.records).toHaveLength(1);
    expect(next.records[0].status).toBe('P');
    expect(next.records[0].date).toBe('2026-12-24');
    expect(next.error).toBeNull();
  });

  it('prevents duplicate attendance entries for same student, subject, and date (timezone-normalized)', () => {
    const first = reducer(
      emptyState,
      markAttendance({
        studentId: 'CS24A001',
        subjectId: 'SUB-CS301',
        date: '2026-12-24',
        status: 'P',
      })
    );
    const second = reducer(
      first,
      markAttendance({
        studentId: 'CS24A001',
        subjectId: 'SUB-CS301',
        date: '2026-12-24T15:30:00.000Z',
        status: 'A',
      })
    );
    expect(second.records).toHaveLength(1);
    expect(second.records[0].status).toBe('P');
    expect(second.error).toMatch(/already marked/i);
  });

  it('updates an existing attendance record without creating a duplicate', () => {
    const first = reducer(
      emptyState,
      markAttendance({
        id: 'ATT-1',
        studentId: 'CS24A001',
        subjectId: 'SUB-CS301',
        date: '2026-12-24',
        status: 'P',
      })
    );
    const updated = reducer(
      first,
      updateAttendance({
        studentId: 'CS24A001',
        subjectId: 'SUB-CS301',
        date: '2026-12-24',
        status: 'E',
        remarks: 'Hackathon representation',
      })
    );
    expect(updated.records).toHaveLength(1);
    expect(updated.records[0].status).toBe('E');
    expect(updated.records[0].remarks).toBe('Hackathon representation');
  });

  it('changes status directly via changeAttendanceStatus', () => {
    const first = reducer(
      emptyState,
      markAttendance({
        id: 'ATT-9',
        studentId: 'CS24A001',
        subjectId: 'SUB-CS301',
        date: '2026-12-24',
        status: 'A',
      })
    );
    const changed = reducer(
      first,
      changeAttendanceStatus({ id: 'ATT-9', status: 'PL' })
    );
    expect(changed.records[0].status).toBe('PL');
  });

  it('upserts class attendance batch without duplicates', () => {
    const first = reducer(
      emptyState,
      markClassAttendance({
        subjectId: 'SUB-CS301',
        date: '2026-12-24',
        department: 'Computer Science',
        semester: '3',
        section: 'A',
        entries: [
          { studentId: 'CS24A001', status: 'P' },
          { studentId: 'CS24A002', status: 'A' },
        ],
      })
    );
    expect(first.records).toHaveLength(2);

    const second = reducer(
      first,
      markClassAttendance({
        subjectId: 'SUB-CS301',
        date: '2026-12-24',
        department: 'Computer Science',
        semester: '3',
        section: 'A',
        entries: [
          { studentId: 'CS24A001', status: 'P' },
          { studentId: 'CS24A002', status: 'E' },
          { studentId: 'CS24A003', status: 'PL' },
        ],
      })
    );
    expect(second.records).toHaveLength(3);
    expect(second.records.find((r) => r.studentId === 'CS24A002').status).toBe('E');
  });
});
