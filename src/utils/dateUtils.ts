import { differenceInCalendarDays, format, subDays } from 'date-fns';

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Returns local calendar date formatted as YYYY-MM-DD.
 */
export function getTodayISO(referenceDate: Date = new Date()): string {
  return format(referenceDate, 'yyyy-MM-dd');
}

/**
 * Validates that a string is a strictly valid calendar date in YYYY-MM-DD format.
 * Rejects impossible dates like 2026-02-30 or 2026-13-01.
 */
export function isValidISODate(dateStr: string): boolean {
  if (typeof dateStr !== 'string') return false;
  const trimmed = dateStr.trim();
  const match = ISO_DATE_REGEX.exec(trimmed);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Parses a validated YYYY-MM-DD string into a local midnight Date object.
 */
export function parseISODateSafe(dateStr: string): Date | null {
  if (!isValidISODate(dateStr)) return null;
  const [year, month, day] = dateStr.trim().split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Checks whether a valid YYYY-MM-DD date string is strictly after today's local date.
 */
export function isFutureISODate(dateStr: string, todayISO: string = getTodayISO()): boolean {
  if (!isValidISODate(dateStr) || !isValidISODate(todayISO)) return false;
  return dateStr.trim() > todayISO;
}

/**
 * Returns YYYY-MM-DD for N calendar days before the given reference date string.
 */
export function getDaysAgoISO(days: number, referenceISO: string = getTodayISO()): string {
  const ref = parseISODateSafe(referenceISO) ?? new Date();
  return format(subDays(ref, days), 'yyyy-MM-dd');
}

/**
 * Formats YYYY-MM-DD into a clean human-readable date like "06 Dec 2026".
 */
export function formatDisplayDate(dateStr: string): string {
  const parsed = parseISODateSafe(dateStr);
  if (!parsed) return dateStr;
  return format(parsed, 'dd MMM yyyy');
}

/**
 * Returns inclusive calendar days between todayISO and targetDateISO.
 * Due today -> 1 day. Past date -> 0 (with overdueDays > 0).
 */
export function getGoalDayMetrics(
  targetDateISO: string,
  todayISO: string = getTodayISO()
): { isOverdue: boolean; daysRemaining: number; overdueDays: number } {
  const target = parseISODateSafe(targetDateISO);
  const today = parseISODateSafe(todayISO);

  if (!target || !today) {
    return { isOverdue: false, daysRemaining: 1, overdueDays: 0 };
  }

  const diff = differenceInCalendarDays(target, today);
  if (diff < 0) {
    return {
      isOverdue: true,
      daysRemaining: 0,
      overdueDays: Math.abs(diff),
    };
  }

  // Inclusive count: due today (diff === 0) => 1 day; diff === 19 => 20 days.
  return {
    isOverdue: false,
    daysRemaining: Math.max(1, diff + 1),
    overdueDays: 0,
  };
}
