import { Habit } from '../models/Habit.js';
import { HabitCompletion } from '../models/HabitCompletion.js';
import { Goal } from '../models/Goal.js';
import { getLastNDays, toDateKey } from '../utils/dates.js';
import { computeStreak, isDueToday, isScheduledDay } from '../utils/streak.js';

export async function getDashboard(req, res, next) {
  try {
    const tz = req.user.timezone || 'UTC';
    const today = toDateKey(new Date(), tz);

    const habits = await Habit.find({ userId: req.user._id, archived: { $ne: true } }).lean();
    const habitIds = habits.map((h) => h._id);

    const todayCompletions = await HabitCompletion.find({
      userId: req.user._id,
      dateKey: today,
      habitId: { $in: habitIds },
    }).lean();

    const completedTodaySet = new Set(todayCompletions.map((c) => String(c.habitId)));
    const dueToday = habits.filter((h) => isDueToday(h, tz));
    const completedDue = dueToday.filter((h) => completedTodaySet.has(String(h._id)));

    const allCompletions = await HabitCompletion.find({ userId: req.user._id }).lean();
    const byHabit = new Map();
    for (const c of allCompletions) {
      if (!byHabit.has(String(c.habitId))) byHabit.set(String(c.habitId), new Set());
      byHabit.get(String(c.habitId)).add(c.dateKey);
    }

    let bestStreak = 0;
    for (const h of habits) {
      const streak = computeStreak(byHabit.get(String(h._id)) || new Set(), h, tz);
      if (streak > bestStreak) bestStreak = streak;
    }

    const goals = await Goal.find({ userId: req.user._id, status: 'active' }).lean();
    const avgGoalProgress =
      goals.length > 0
        ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length)
        : 0;

    const productivityScore =
      dueToday.length > 0
        ? Math.round((completedDue.length / dueToday.length) * 100)
        : habits.length > 0
          ? 100
          : 0;

    res.json({
      productivityScore,
      habitsDueToday: dueToday.length,
      habitsCompletedToday: completedDue.length,
      bestStreak,
      activeGoals: goals.length,
      avgGoalProgress,
      insight: buildInsight(productivityScore, completedDue.length, dueToday.length, bestStreak),
    });
  } catch (err) {
    next(err);
  }
}

function buildInsight(score, completed, due, bestStreak) {
  if (due === 0) return 'Add habits to start tracking your consistency.';
  if (score === 100) return `Perfect day — all ${due} habits done. Keep it up!`;
  if (score >= 50) return `You're ${completed}/${due} through today's habits. Finish strong.`;
  if (bestStreak >= 7) return `Your best streak is ${bestStreak} days. One check-in can restart momentum.`;
  return 'Small wins compound — complete one habit now.';
}

export async function getWeeklyConsistency(req, res, next) {
  try {
    const tz = req.user.timezone || 'UTC';
    const days = getLastNDays(7, tz);

    const habits = await Habit.find({ userId: req.user._id, archived: { $ne: true } }).lean();

    const completions = await HabitCompletion.find({
      userId: req.user._id,
      dateKey: { $in: days },
    }).lean();

    const chart = days.map((dateKey) => {
      const scheduled = habits.filter((h) => isScheduledDay(dateKey, h));
      const completed = completions.filter(
        (c) => c.dateKey === dateKey && scheduled.some((h) => String(h._id) === String(c.habitId))
      ).length;

      const rate =
        scheduled.length > 0 ? Math.round((completed / scheduled.length) * 100) : 0;

      return { date: dateKey, completed, scheduled: scheduled.length, rate };
    });

    res.json({ chart });
  } catch (err) {
    next(err);
  }
}

export async function getHeatmap(req, res, next) {
  try {
    const tz = req.user.timezone || 'UTC';
    const days = getLastNDays(84, tz);

    const completions = await HabitCompletion.find({
      userId: req.user._id,
      dateKey: { $in: days },
    }).lean();

    const counts = {};
    for (const d of days) counts[d] = 0;
    for (const c of completions) {
      if (counts[c.dateKey] !== undefined) counts[c.dateKey] += 1;
    }

    res.json({
      heatmap: days.map((date) => ({ date, count: counts[date] })),
    });
  } catch (err) {
    next(err);
  }
}
