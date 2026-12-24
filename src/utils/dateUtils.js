/**
 * Timezone-safe date utilities using local YYYY-MM-DD strings.
 * All attendance dates are stored and compared as normalized YYYY-MM-DD strings
 * to prevent timezone-related duplicate records.
 */

export function pad2(num) {
  return String(num).padStart(2, '0');
}

export function getTodayDateString() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function getCurrentMonthString() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

export function normalizeDateString(input) {
  if (!input) return '';
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})T/);
    if (isoMatch) return isoMatch[1];
  }
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getMonthKey(dateString) {
  const normalized = normalizeDateString(dateString);
  return normalized ? normalized.slice(0, 7) : '';
}

export function formatDisplayDate(dateString) {
  const normalized = normalizeDateString(dateString);
  if (!normalized) return '—';
  const [year, month, day] = normalized.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(dateString) {
  const normalized = normalizeDateString(dateString);
  if (!normalized) return '';
  const [year, month, day] = normalized.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatMonthLabel(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || '—';
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function isDateInRange(dateString, startDate, endDate) {
  const normalized = normalizeDateString(dateString);
  if (!normalized) return false;
  if (startDate && normalized < normalizeDateString(startDate)) return false;
  if (endDate && normalized > normalizeDateString(endDate)) return false;
  return true;
}

export function getMonthStartAndEnd(monthKey) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) {
    return { startDate: '', endDate: '' };
  }
  const [year, month] = monthKey.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  return {
    startDate: `${year}-${pad2(month)}-01`,
    endDate: `${year}-${pad2(month)}-${pad2(lastDay)}`,
  };
}
