import { describe, it, expect } from 'vitest';
import { selectFilteredStudents, selectStudentsForClass } from '../../features/students/studentsSelectors';
import {
  selectDashboardStats,
  selectLowAttendanceStudents,
  selectSubjectWiseSummaries,
  selectDailyAttendanceSummaries,
  selectMonthlyAttendanceReports,
} from '../../features/attendance/attendanceSelectors';

const baseState = {
  students: {
    items: [
      { studentId: 'S1', fullName: 'Aarav', department: 'CS', semester: '3', section: 'A', email: 'a@e.com', isDeleted: false },
      { studentId: 'S2', fullName: 'Diya', department: 'CS', semester: '3', section: 'A', email: 'd@e.com', isDeleted: false },
      { studentId: 'S3', fullName: 'Kabir', department: 'IT', semester: '5', section: 'B', email: 'k@e.com', isDeleted: false },
      { studentId: 'S4', fullName: 'Archived', department: 'CS', semester: '3', section: 'A', email: 'x@e.com', isDeleted: true },
    ],
  },
  subjects: {
    items: [
      { subjectId: 'SUB1', subjectCode: 'CS301', subjectName: 'DSA', department: 'CS', semester: '3', assignedSection: 'A' },
    ],
  },
  attendance: {
    records: [
      { id: '1', studentId: 'S1', subjectId: 'SUB1', department: 'CS', semester: '3', section: 'A', date: '2026-11-10', status: 'P' },
      { id: '2', studentId: 'S1', subjectId: 'SUB1', department: 'CS', semester: '3', section: 'A', date: '2026-12-10', status: 'P' },
      { id: '3', studentId: 'S2', subjectId: 'SUB1', department: 'CS', semester: '3', section: 'A', date: '2026-11-10', status: 'A' },
      { id: '4', studentId: 'S2', subjectId: 'SUB1', department: 'CS', semester: '3', section: 'A', date: '2026-12-10', status: 'A' },
      { id: '5', studentId: 'S2', subjectId: 'SUB1', department: 'CS', semester: '3', section: 'A', date: '2026-12-15', status: 'P' },
      // S2 has 1/3 = 33.3% (below 45%)
      { id: '6', studentId: 'S3', subjectId: 'SUB1', department: 'IT', semester: '5', section: 'B', date: '2026-12-15', status: 'PL' },
    ],
  },
  filters: {
    studentSearch: 'aar',
    studentDepartment: 'CS',
    studentSemester: '3',
    studentSection: 'A',
    showArchivedStudents: false,
    lowAttendanceDepartment: '',
    lowAttendanceSemester: '',
    lowAttendanceSection: '',
    lowAttendanceSubjectId: '',
  },
  preferences: {
    attendanceThreshold: 45,
    includeOfficialEngagementAsAttended: true,
    excludeInternshipFromDenominator: true,
  },
};

describe('memoized Redux selectors', () => {
  it('filters students accurately and excludes archived by default', () => {
    const result = selectFilteredStudents(baseState);
    expect(result).toHaveLength(1);
    expect(result[0].studentId).toBe('S1');
  });

  it('selects active students registered for a specific class', () => {
    const list = selectStudentsForClass(baseState, { department: 'CS', semester: '3', section: 'A' });
    expect(list.map((s) => s.studentId)).toEqual(['S1', 'S2']);
  });

  it('identifies students below the configured attendance threshold', () => {
    const low45 = selectLowAttendanceStudents(baseState);
    expect(low45).toHaveLength(1);
    expect(low45[0].studentId).toBe('S2');
    expect(low45[0].percentage).toBe(33.3);

    const low30 = selectLowAttendanceStudents({
      ...baseState,
      preferences: { ...baseState.preferences, attendanceThreshold: 30 },
    });
    expect(low30).toHaveLength(0);
  });

  it('calculates subject-wise, daily, monthly, and dashboard stats accurately', () => {
    const subjectStats = selectSubjectWiseSummaries(baseState);
    expect(subjectStats[0].eligibleSessions).toBe(5);
    expect(subjectStats[0].percentage).toBe(60);

    const daily = selectDailyAttendanceSummaries(baseState);
    expect(daily).toHaveLength(3);
    expect(daily[0].date).toBe('2026-11-10');

    const monthly = selectMonthlyAttendanceReports(baseState);
    expect(monthly.map((m) => m.month)).toEqual(['2026-11', '2026-12']);

    const dashboard = selectDashboardStats(baseState);
    expect(dashboard.totalStudents).toBe(3);
    expect(dashboard.totalPresent).toBe(3);
    expect(dashboard.totalAbsent).toBe(2);
    expect(dashboard.totalInternship).toBe(1);
    expect(dashboard.studentsBelowThreshold).toBe(1);
    expect(dashboard.overallPercentage).toBe(60);
  });

  it('memoizes selector output when unrelated state changes', () => {
    const first = selectDashboardStats(baseState);
    const second = selectDashboardStats({
      ...baseState,
      filters: { ...baseState.filters, studentSearch: 'something-else' },
    });
    expect(second).toBe(first);
  });
});
