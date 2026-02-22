import { format, parseISO, startOfDay, subDays } from "date-fns";

/**
 * Calculates a consecutive-day streak ending today or yesterday.
 */
export function calculateStreak(completionDates: string[], referenceDate = new Date()) {
  const normalized = new Set(
    completionDates.map((date) => format(parseISO(date), "yyyy-MM-dd")),
  );

  let cursor = startOfDay(referenceDate);
  const todayKey = format(cursor, "yyyy-MM-dd");

  if (!normalized.has(todayKey)) {
    cursor = subDays(cursor, 1);
  }

  let streak = 0;

  while (true) {
    const key = format(cursor, "yyyy-MM-dd");
    if (!normalized.has(key)) break;
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
}

export function isCompletedToday(completionDates: string[], referenceDate = new Date()) {
  const todayKey = format(referenceDate, "yyyy-MM-dd");
  return completionDates.includes(todayKey);
}
