import { describe, it, expect } from 'vitest';
import {
  calculateAttendanceSummary,
  formatPercentage,
  isBelowThreshold,
} from '../../features/attendance/attendanceUtils';
import { buildCsvContent, escapeCsvCell } from '../../utils/csvExport';

describe('attendanceUtils calculations', () => {
  it('calculates default percentage correctly (P & E attended, PL excluded from denominator)', () => {
    const records = [
      { status: 'P' },
      { status: 'P' },
      { status: 'A' },
      { status: 'E' },
      { status: 'PL' },
      { status: 'PL' },
    ];
    const summary = calculateAttendanceSummary(records);
    expect(summary.totalSessions).toBe(6);
    expect(summary.present).toBe(2);
    expect(summary.absent).toBe(1);
    expect(summary.engagement).toBe(1);
    expect(summary.internship).toBe(2);
    expect(summary.eligibleSessions).toBe(4); // P + A + E
    expect(summary.countedAttendance).toBe(3); // P + E
    expect(summary.percentage).toBe(75);
  });

  it('respects configurable rules when E is not counted as attended or PL is included', () => {
    const records = [{ status: 'P' }, { status: 'A' }, { status: 'E' }, { status: 'PL' }];
    const custom = calculateAttendanceSummary(records, {
      includeOfficialEngagementAsAttended: false,
      excludeInternshipFromDenominator: false,
    });
    // Eligible = 4, Attended = P (1) + PL (1) = 2 => 50%
    expect(custom.eligibleSessions).toBe(4);
    expect(custom.countedAttendance).toBe(2);
    expect(custom.percentage).toBe(50);
  });

  it('avoids division-by-zero and returns null / N/A when no eligible sessions exist', () => {
    const emptySummary = calculateAttendanceSummary([]);
    expect(emptySummary.percentage).toBeNull();
    expect(formatPercentage(emptySummary.percentage)).toBe('N/A');

    const onlyInternship = calculateAttendanceSummary([{ status: 'PL' }, { status: 'PL' }]);
    expect(onlyInternship.eligibleSessions).toBe(0);
    expect(onlyInternship.percentage).toBeNull();
    expect(formatPercentage(onlyInternship.percentage)).toBe('N/A');
  });

  it('checks attendance threshold accurately', () => {
    expect(isBelowThreshold(44.9, 45)).toBe(true);
    expect(isBelowThreshold(45, 45)).toBe(false);
    expect(isBelowThreshold(null, 45)).toBe(false);
    expect(isBelowThreshold(55, 60)).toBe(true);
  });

  it('escapes special characters properly for CSV export', () => {
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
    const csv = buildCsvContent(
      [
        { label: 'Name', key: 'name' },
        { label: 'Note', key: 'note' },
      ],
      [{ name: 'Mehta, Aarav', note: 'Line1\nLine2' }]
    );
    expect(csv).toContain('"Mehta, Aarav"');
    expect(csv).toContain('"Line1\nLine2"');
  });
});
