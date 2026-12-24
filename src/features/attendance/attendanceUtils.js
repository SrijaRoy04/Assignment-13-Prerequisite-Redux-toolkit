import { ATTENDANCE_STATUS, DEFAULT_ATTENDANCE_RULES } from '../../utils/constants';
import { normalizeDateString } from '../../utils/dateUtils';

/**
 * Counts attendance statuses and calculates attendance percentage safely.
 *
 * Rules (configurable via preferencesSlice):
 * - Present (P): Counted as attended & eligible
 * - Absent (A): Counted as not attended & eligible
 * - Internship Placed (PL): Excluded from regular denominator by default
 * - Official Engagement (E): Counted as attended & eligible by default (displayed separately)
 */
export function calculateAttendanceSummary(records = [], rules = DEFAULT_ATTENDANCE_RULES) {
  const mergedRules = {
    ...DEFAULT_ATTENDANCE_RULES,
    ...(rules || {}),
  };

  let present = 0;
  let absent = 0;
  let internship = 0;
  let engagement = 0;

  for (const record of records) {
    if (!record) continue;
    switch (record.status) {
      case ATTENDANCE_STATUS.PRESENT:
        present += 1;
        break;
      case ATTENDANCE_STATUS.ABSENT:
        absent += 1;
        break;
      case ATTENDANCE_STATUS.INTERNSHIP:
        internship += 1;
        break;
      case ATTENDANCE_STATUS.ENGAGEMENT:
        engagement += 1;
        break;
      default:
        break;
    }
  }

  const totalSessions = present + absent + internship + engagement;

  let eligibleSessions = present + absent + engagement;
  if (!mergedRules.excludeInternshipFromDenominator) {
    eligibleSessions += internship;
  }

  let attendedCount = present;
  if (mergedRules.includeOfficialEngagementAsAttended) {
    attendedCount += engagement;
  }
  if (!mergedRules.excludeInternshipFromDenominator) {
    attendedCount += internship;
  }

  const percentage =
    eligibleSessions > 0 ? Number(((attendedCount / eligibleSessions) * 100).toFixed(1)) : null;

  return {
    totalSessions,
    eligibleSessions,
    countedAttendance: attendedCount,
    present,
    absent,
    internship,
    engagement,
    percentage,
  };
}

export function formatPercentage(percentage) {
  if (percentage === null || percentage === undefined || Number.isNaN(percentage)) {
    return 'N/A';
  }
  return `${Number(percentage).toFixed(1)}%`;
}

export function isBelowThreshold(percentage, threshold = 45) {
  if (percentage === null || percentage === undefined || Number.isNaN(percentage)) {
    return false;
  }
  return percentage < Number(threshold);
}

export function getAttendanceHealthStatus(percentage, threshold = 45) {
  if (percentage === null || percentage === undefined) {
    return { level: 'none', label: 'No Data', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200' };
  }
  const t = Number(threshold);
  if (percentage < Math.max(t - 15, 25)) {
    return { level: 'critical', label: 'Critical', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (percentage < t) {
    return { level: 'warning', label: 'Low', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' };
  }
  if (percentage < 75) {
    return { level: 'moderate', label: 'Satisfactory', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
  }
  return { level: 'good', label: 'Good', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
}

export function findExistingAttendanceRecord(records, studentId, subjectId, date) {
  const normalizedDate = normalizeDateString(date);
  return (
    records.find(
      (r) =>
        r.studentId === studentId &&
        r.subjectId === subjectId &&
        normalizeDateString(r.date) === normalizedDate
    ) || null
  );
}

export function deduplicateAttendanceRecords(records = []) {
  const map = new Map();
  for (const record of records) {
    if (!record || !record.studentId || !record.subjectId || !record.date) continue;
    const normalizedDate = normalizeDateString(record.date);
    const key = `${record.studentId}__${record.subjectId}__${normalizedDate}`;
    map.set(key, { ...record, date: normalizedDate });
  }
  return Array.from(map.values());
}
