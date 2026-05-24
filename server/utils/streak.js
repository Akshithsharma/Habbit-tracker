import { addDays, dayOfWeek, toDateKey } from './dates.js';

const WEEKDAY_INDICES = [1, 2, 3, 4, 5];

export function isScheduledDay(dateKey, habit) {
  if (habit.frequency === 'daily') return true;
  if (habit.frequency === 'weekdays') return WEEKDAY_INDICES.includes(dayOfWeek(dateKey));
  if (habit.frequency === 'weekly' && habit.frequencyDays?.length) {
    return habit.frequencyDays.includes(dayOfWeek(dateKey));
  }
  return true;
}

/** Walk backward from today; count consecutive scheduled days with completions */
export function computeStreak(completedSet, habit, timeZone = 'UTC') {
  let streak = 0;
  let cursor = toDateKey(new Date(), timeZone);
  const maxLookback = 400;

  for (let i = 0; i < maxLookback; i++) {
    if (!isScheduledDay(cursor, habit)) {
      cursor = addDays(cursor, -1);
      continue;
    }

    if (completedSet.has(cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
      continue;
    }

    const today = toDateKey(new Date(), timeZone);
    if (cursor === today) {
      cursor = addDays(cursor, -1);
      continue;
    }
    break;
  }

  return streak;
}

export function isDueToday(habit, timeZone = 'UTC') {
  const today = toDateKey(new Date(), timeZone);
  return isScheduledDay(today, habit);
}
