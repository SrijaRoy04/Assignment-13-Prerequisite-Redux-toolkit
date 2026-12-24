import { createSelector } from '@reduxjs/toolkit';
import {
  calculateAttendanceSummary,
  isBelowThreshold,
} from './attendanceUtils';
import {
  selectActiveStudents,
  selectAllStudents,
  selectStudentByIdMap,
} from '../students/studentsSelectors';
import {
  selectAllSubjects,
  selectSubjectByIdMap,
} from '../subjects/subjectsSelectors';
import {
  formatMonthLabel,
  formatShortDate,
  getMonthKey,
  isDateInRange,
  normalizeDateString,
} from '../../utils/dateUtils';

export const selectAttendanceState = (state) => state.attendance;
export const selectAllAttendanceRecords = (state) => state.attendance.records;
export const selectAttendanceActivityLog = (state) => state.attendance.activityLog;
export const selectAttendanceLoading = (state) => state.attendance.loading;
export const selectAttendanceSaving = (state) => state.attendance.saving;
export const selectAttendanceError = (state) => state.attendance.error;
export const selectAttendanceMessage = (state) => state.attendance.lastActionMessage;

export const selectAttendanceThreshold = (state) => state.preferences.attendanceThreshold;

export const selectAttendanceRules = createSelector(
  [
    (state) => state.preferences.includeOfficialEngagementAsAttended,
    (state) => state.preferences.excludeInternshipFromDenominator,
  ],
  (includeOfficialEngagementAsAttended, excludeInternshipFromDenominator) => ({
    includeOfficialEngagementAsAttended,
    excludeInternshipFromDenominator,
  })
);

/**
 * Attendance records indexed by (studentId) for a given date and subject.
 */
export const selectAttendanceForDateAndSubject = createSelector(
  [
    selectAllAttendanceRecords,
    (_, params) => normalizeDateString(params?.date),
    (_, params) => params?.subjectId || '',
  ],
  (records, date, subjectId) => {
    if (!date || !subjectId) return [];
    return records.filter(
      (r) => r.subjectId === subjectId && normalizeDateString(r.date) === date
    );
  }
);

export const selectAttendanceMapForDateAndSubject = createSelector(
  [selectAttendanceForDateAndSubject],
  (records) => {
    const map = {};
    for (const record of records) {
      map[record.studentId] = record;
    }
    return map;
  }
);

/**
 * Individual attendance summaries for all students (including archived for historical integrity).
 */
export const selectStudentAttendanceSummariesMap = createSelector(
  [selectAllAttendanceRecords, selectAttendanceRules],
  (records, rules) => {
    const grouped = {};
    for (const record of records) {
      if (!grouped[record.studentId]) grouped[record.studentId] = [];
      grouped[record.studentId].push(record);
    }
    const map = {};
    for (const [studentId, studentRecords] of Object.entries(grouped)) {
      map[studentId] = calculateAttendanceSummary(studentRecords, rules);
    }
    return map;
  }
);

export const selectStudentAttendanceList = createSelector(
  [selectActiveStudents, selectStudentAttendanceSummariesMap],
  (students, summaryMap) =>
    students.map((student) => {
      const summary = summaryMap[student.studentId] || calculateAttendanceSummary([]);
      return {
        ...student,
        ...summary,
      };
    })
);

export const selectIndividualStudentAttendance = createSelector(
  [
    selectAllAttendanceRecords,
    selectAttendanceRules,
    selectSubjectByIdMap,
    (_, studentId) => studentId,
  ],
  (records, rules, subjectMap, studentId) => {
    const studentRecords = records
      .filter((r) => r.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));

    const overall = calculateAttendanceSummary(studentRecords, rules);

    const bySubjectMap = {};
    for (const r of studentRecords) {
      if (!bySubjectMap[r.subjectId]) bySubjectMap[r.subjectId] = [];
      bySubjectMap[r.subjectId].push(r);
    }

    const bySubject = Object.entries(bySubjectMap).map(([subjectId, recs]) => {
      const subject = subjectMap[subjectId];
      return {
        subjectId,
        subjectCode: subject?.subjectCode || subjectId,
        subjectName: subject?.subjectName || 'Unknown Subject',
        ...calculateAttendanceSummary(recs, rules),
      };
    });

    return {
      records: studentRecords,
      overall,
      bySubject,
    };
  }
);

/**
 * Subject-wise attendance summaries.
 */
export const selectSubjectWiseSummaries = createSelector(
  [selectAllSubjects, selectAllAttendanceRecords, selectAttendanceRules],
  (subjects, records, rules) => {
    const grouped = {};
    for (const record of records) {
      if (!grouped[record.subjectId]) grouped[record.subjectId] = [];
      grouped[record.subjectId].push(record);
    }

    return subjects.map((subject) => {
      const subRecords = grouped[subject.subjectId] || [];
      const summary = calculateAttendanceSummary(subRecords, rules);
      return {
        ...subject,
        ...summary,
      };
    });
  }
);

/**
 * Department-wise attendance summaries.
 */
export const selectDepartmentWiseSummaries = createSelector(
  [selectAllAttendanceRecords, selectStudentByIdMap, selectAttendanceRules],
  (records, studentMap, rules) => {
    const grouped = {};
    for (const record of records) {
      const dept = record.department || studentMap[record.studentId]?.department || 'Unassigned';
      if (!grouped[dept]) grouped[dept] = [];
      grouped[dept].push(record);
    }

    return Object.entries(grouped)
      .map(([department, deptRecords]) => ({
        department,
        ...calculateAttendanceSummary(deptRecords, rules),
      }))
      .sort((a, b) => a.department.localeCompare(b.department));
  }
);

/**
 * Semester-wise attendance summaries.
 */
export const selectSemesterWiseSummaries = createSelector(
  [selectAllAttendanceRecords, selectStudentByIdMap, selectAttendanceRules],
  (records, studentMap, rules) => {
    const grouped = {};
    for (const record of records) {
      const sem = String(record.semester || studentMap[record.studentId]?.semester || 'N/A');
      if (!grouped[sem]) grouped[sem] = [];
      grouped[sem].push(record);
    }

    return Object.entries(grouped)
      .map(([semester, semRecords]) => ({
        semester: `Sem ${semester}`,
        semesterValue: semester,
        ...calculateAttendanceSummary(semRecords, rules),
      }))
      .sort((a, b) => a.semesterValue.localeCompare(b.semesterValue, undefined, { numeric: true }));
  }
);

/**
 * Daily attendance summaries sorted chronologically.
 */
export const selectDailyAttendanceSummaries = createSelector(
  [selectAllAttendanceRecords, selectAttendanceRules],
  (records, rules) => {
    const grouped = {};
    for (const record of records) {
      const date = normalizeDateString(record.date);
      if (!date) continue;
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(record);
    }

    return Object.keys(grouped)
      .sort()
      .map((date) => ({
        date,
        label: formatShortDate(date),
        uniqueStudents: new Set(grouped[date].map((r) => r.studentId)).size,
        ...calculateAttendanceSummary(grouped[date], rules),
      }));
  }
);

/**
 * Monthly attendance summaries sorted chronologically.
 */
export const selectMonthlyAttendanceReports = createSelector(
  [selectAllAttendanceRecords, selectAttendanceRules],
  (records, rules) => {
    const grouped = {};
    for (const record of records) {
      const month = getMonthKey(record.date);
      if (!month) continue;
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(record);
    }

    return Object.keys(grouped)
      .sort()
      .map((month) => ({
        month,
        label: formatMonthLabel(month),
        uniqueStudents: new Set(grouped[month].map((r) => r.studentId)).size,
        sessionsCount: new Set(grouped[month].map((r) => `${r.subjectId}_${r.date}`)).size,
        ...calculateAttendanceSummary(grouped[month], rules),
      }));
  }
);

/**
 * Students below the configured attendance threshold (with optional Low Attendance page filters).
 */
export const selectLowAttendanceStudents = createSelector(
  [
    selectActiveStudents,
    selectAllAttendanceRecords,
    selectAttendanceRules,
    selectAttendanceThreshold,
    (state) => state.filters.lowAttendanceDepartment,
    (state) => state.filters.lowAttendanceSemester,
    (state) => state.filters.lowAttendanceSection,
    (state) => state.filters.lowAttendanceSubjectId,
  ],
  (
    students,
    records,
    rules,
    threshold,
    department,
    semester,
    section,
    subjectId
  ) => {
    const relevantRecords = subjectId
      ? records.filter((r) => r.subjectId === subjectId)
      : records;

    const byStudent = {};
    for (const r of relevantRecords) {
      if (!byStudent[r.studentId]) byStudent[r.studentId] = [];
      byStudent[r.studentId].push(r);
    }

    return students
      .filter((student) => {
        if (department && student.department !== department) return false;
        if (semester && String(student.semester) !== String(semester)) return false;
        if (section && student.section !== section) return false;
        return true;
      })
      .map((student) => {
        const summary = calculateAttendanceSummary(byStudent[student.studentId] || [], rules);
        return {
          ...student,
          ...summary,
          shortfall:
            summary.percentage !== null
              ? Number(Math.max(0, threshold - summary.percentage).toFixed(1))
              : 0,
        };
      })
      .filter((s) => isBelowThreshold(s.percentage, threshold))
      .sort((a, b) => (a.percentage ?? 0) - (b.percentage ?? 0));
  }
);

/**
 * Dashboard KPI statistics (derived strictly from Redux state).
 */
export const selectDashboardStats = createSelector(
  [
    selectActiveStudents,
    selectAllSubjects,
    selectAllAttendanceRecords,
    selectAttendanceRules,
    selectAttendanceThreshold,
    selectStudentAttendanceSummariesMap,
  ],
  (students, subjects, records, rules, threshold, studentSummaryMap) => {
    const overall = calculateAttendanceSummary(records, rules);

    const studentsBelowThreshold = students.filter((student) => {
      const summary = studentSummaryMap[student.studentId];
      return summary ? isBelowThreshold(summary.percentage, threshold) : false;
    }).length;

    const statusDistribution = [
      { name: 'Present (P)', code: 'P', value: overall.present, color: '#059669' },
      { name: 'Absent (A)', code: 'A', value: overall.absent, color: '#e11d48' },
      { name: 'Internship (PL)', code: 'PL', value: overall.internship, color: '#4f46e5' },
      { name: 'Engagement (E)', code: 'E', value: overall.engagement, color: '#d97706' },
    ];

    return {
      totalStudents: students.length,
      totalSubjects: subjects.length,
      totalRecords: records.length,
      totalPresent: overall.present,
      totalAbsent: overall.absent,
      totalInternship: overall.internship,
      totalEngagement: overall.engagement,
      overallPercentage: overall.percentage,
      studentsBelowThreshold,
      threshold,
      statusDistribution,
    };
  }
);

/**
 * Filtered attendance records for the Attendance Records explorer page.
 */
export const selectFilteredAttendanceRecords = createSelector(
  [
    selectAllAttendanceRecords,
    selectStudentByIdMap,
    selectSubjectByIdMap,
    (state) => state.filters.recordsDate,
    (state) => state.filters.recordsSubjectId,
    (state) => state.filters.recordsDepartment,
    (state) => state.filters.recordsStatus,
    (state) => state.filters.recordsSearch,
  ],
  (records, studentMap, subjectMap, date, subjectId, department, status, search) => {
    const q = String(search || '').trim().toLowerCase();
    const normalizedFilterDate = normalizeDateString(date);

    return records
      .filter((record) => {
        if (normalizedFilterDate && normalizeDateString(record.date) !== normalizedFilterDate) {
          return false;
        }
        if (subjectId && record.subjectId !== subjectId) return false;
        const student = studentMap[record.studentId];
        const dept = record.department || student?.department || '';
        if (department && dept !== department) return false;
        if (status && record.status !== status) return false;
        if (q) {
          const subject = subjectMap[record.subjectId];
          const matchId = record.studentId.toLowerCase().includes(q);
          const matchName = String(student?.fullName || '').toLowerCase().includes(q);
          const matchSubject = String(subject?.subjectName || '').toLowerCase().includes(q);
          const matchCode = String(subject?.subjectCode || '').toLowerCase().includes(q);
          if (!matchId && !matchName && !matchSubject && !matchCode) return false;
        }
        return true;
      })
      .map((record) => {
        const student = studentMap[record.studentId];
        const subject = subjectMap[record.subjectId];
        return {
          ...record,
          studentName: student?.fullName || record.studentId,
          studentDeleted: Boolean(student?.isDeleted),
          subjectCode: subject?.subjectCode || record.subjectId,
          subjectName: subject?.subjectName || 'Unknown Subject',
          department: record.department || student?.department || '—',
          semester: record.semester || student?.semester || '—',
          section: record.section || student?.section || '—',
        };
      })
      .sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return a.studentId.localeCompare(b.studentId);
      });
  }
);

/**
 * Report-filtered records shared across all Attendance Reports views.
 */
export const selectReportFilteredRecords = createSelector(
  [
    selectAllAttendanceRecords,
    selectStudentByIdMap,
    (state) => state.filters,
  ],
  (records, studentMap, filters) => {
    const {
      reportType,
      reportStudentId,
      reportSubjectId,
      reportDepartment,
      reportSemester,
      reportSection,
      reportDate,
      reportMonth,
      reportStartDate,
      reportEndDate,
    } = filters;

    return records.filter((record) => {
      const student = studentMap[record.studentId];
      const dept = record.department || student?.department || '';
      const sem = String(record.semester || student?.semester || '');
      const sec = record.section || student?.section || '';

      if (reportStudentId && record.studentId !== reportStudentId) return false;
      if (reportSubjectId && record.subjectId !== reportSubjectId) return false;
      if (reportDepartment && dept !== reportDepartment) return false;
      if (reportSemester && sem !== String(reportSemester)) return false;
      if (reportSection && sec !== reportSection) return false;

      if (reportType === 'daily' && reportDate) {
        return normalizeDateString(record.date) === normalizeDateString(reportDate);
      }
      if (reportType === 'monthly' && reportMonth) {
        return getMonthKey(record.date) === reportMonth;
      }
      if (reportType === 'range') {
        return isDateInRange(record.date, reportStartDate, reportEndDate);
      }
      return true;
    });
  }
);

export const selectReportSummary = createSelector(
  [selectReportFilteredRecords, selectAttendanceRules],
  (records, rules) => ({
    uniqueStudents: new Set(records.map((r) => r.studentId)).size,
    ...calculateAttendanceSummary(records, rules),
  })
);

export const selectReportRows = createSelector(
  [
    selectReportFilteredRecords,
    selectAllStudents,
    selectStudentByIdMap,
    selectSubjectByIdMap,
    selectAttendanceRules,
    (state) => state.filters.reportType,
  ],
  (records, students, studentMap, subjectMap, rules, reportType) => {
    if (reportType === 'daily') {
      const grouped = {};
      for (const r of records) {
        const key = `${r.subjectId}__${r.date}`;
        if (!grouped[key]) {
          const subject = subjectMap[r.subjectId];
          grouped[key] = {
            key,
            label: subject ? `${subject.subjectCode} — ${subject.subjectName}` : r.subjectId,
            date: r.date,
            subjectCode: subject?.subjectCode || r.subjectId,
            department: r.department || subject?.department || '—',
            semester: r.semester || subject?.semester || '—',
            section: r.section || subject?.assignedSection || '—',
            records: [],
          };
        }
        grouped[key].records.push(r);
      }
      return Object.values(grouped).map((g) => ({
        ...g,
        uniqueStudents: new Set(g.records.map((r) => r.studentId)).size,
        ...calculateAttendanceSummary(g.records, rules),
      }));
    }

    if (reportType === 'monthly') {
      const grouped = {};
      for (const r of records) {
        const month = getMonthKey(r.date);
        if (!grouped[month]) grouped[month] = [];
        grouped[month].push(r);
      }
      return Object.keys(grouped)
        .sort()
        .map((month) => ({
          key: month,
          label: formatMonthLabel(month),
          month,
          uniqueStudents: new Set(grouped[month].map((r) => r.studentId)).size,
          ...calculateAttendanceSummary(grouped[month], rules),
        }));
    }

    if (reportType === 'subject') {
      const grouped = {};
      for (const r of records) {
        if (!grouped[r.subjectId]) grouped[r.subjectId] = [];
        grouped[r.subjectId].push(r);
      }
      return Object.entries(grouped).map(([subjectId, recs]) => {
        const subject = subjectMap[subjectId];
        return {
          key: subjectId,
          subjectId,
          subjectCode: subject?.subjectCode || subjectId,
          label: subject ? `${subject.subjectCode} — ${subject.subjectName}` : subjectId,
          department: subject?.department || '—',
          semester: subject?.semester || '—',
          section: subject?.assignedSection || '—',
          uniqueStudents: new Set(recs.map((r) => r.studentId)).size,
          ...calculateAttendanceSummary(recs, rules),
        };
      });
    }

    if (reportType === 'semester') {
      const grouped = {};
      for (const r of records) {
        const sem = String(r.semester || studentMap[r.studentId]?.semester || 'N/A');
        if (!grouped[sem]) grouped[sem] = [];
        grouped[sem].push(r);
      }
      return Object.entries(grouped)
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
        .map(([semester, recs]) => ({
          key: semester,
          label: `Semester ${semester}`,
          semester,
          uniqueStudents: new Set(recs.map((r) => r.studentId)).size,
          ...calculateAttendanceSummary(recs, rules),
        }));
    }

    if (reportType === 'range') {
      const grouped = {};
      for (const r of records) {
        const date = normalizeDateString(r.date);
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(r);
      }
      return Object.keys(grouped)
        .sort()
        .map((date) => ({
          key: date,
          date,
          label: formatShortDate(date),
          uniqueStudents: new Set(grouped[date].map((r) => r.studentId)).size,
          ...calculateAttendanceSummary(grouped[date], rules),
        }));
    }

    // Default: student-wise
    const grouped = {};
    for (const r of records) {
      if (!grouped[r.studentId]) grouped[r.studentId] = [];
      grouped[r.studentId].push(r);
    }
    return Object.entries(grouped)
      .map(([studentId, recs]) => {
        const student = studentMap[studentId] || students.find((s) => s.studentId === studentId);
        return {
          key: studentId,
          studentId,
          label: student?.fullName || studentId,
          department: student?.department || '—',
          semester: student?.semester || '—',
          section: student?.section || '—',
          isDeleted: Boolean(student?.isDeleted),
          uniqueStudents: 1,
          ...calculateAttendanceSummary(recs, rules),
        };
      })
      .sort((a, b) => a.studentId.localeCompare(b.studentId));
  }
);
