import { Habit } from '../models/Habit.js';
import { HabitCompletion } from '../models/HabitCompletion.js';
import { toDateKey } from '../utils/dates.js';
import { computeStreak, isDueToday } from '../utils/streak.js';

async function getCompletionSet(habitIds, userId) {
  const completions = await HabitCompletion.find({
    userId,
    habitId: { $in: habitIds },
  }).lean();
  const byHabit = new Map();
  for (const c of completions) {
    if (!byHabit.has(String(c.habitId))) byHabit.set(String(c.habitId), new Set());
    byHabit.get(String(c.habitId)).add(c.dateKey);
  }
  return byHabit;
}

function enrichHabit(habit, completedSet, timeZone) {
  const id = String(habit._id);
  const set = completedSet.get(id) || new Set();
  const today = toDateKey(new Date(), timeZone);
  return {
    ...habit,
    id: habit._id,
    streak: computeStreak(set, habit, timeZone),
    completedToday: set.has(today),
    dueToday: isDueToday(habit, timeZone),
  };
}

export async function listHabits(req, res, next) {
  try {
    const { archived } = req.query;
    const filter = { userId: req.user._id };
    if (archived === 'true') filter.archived = true;
    else filter.archived = { $ne: true };

    const habits = await Habit.find(filter).sort({ createdAt: -1 }).lean();
    const completionMap = await getCompletionSet(
      habits.map((h) => h._id),
      req.user._id
    );
    const tz = req.user.timezone || 'UTC';
    res.json({
      habits: habits.map((h) => enrichHabit(h, completionMap, tz)),
    });
  } catch (err) {
    next(err);
  }
}

export async function createHabit(req, res, next) {
  try {
    const habit = await Habit.create({ ...req.body, userId: req.user._id });
    const tz = req.user.timezone || 'UTC';
    res.status(201).json({
      habit: enrichHabit(habit.toObject(), new Map(), tz),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateHabit(req, res, next) {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const fields = ['title', 'description', 'category', 'color', 'frequency', 'frequencyDays', 'archived'];
    for (const f of fields) {
      if (req.body[f] !== undefined) habit[f] = req.body[f];
    }
    await habit.save();

    const completions = await HabitCompletion.find({ habitId: habit._id, userId: req.user._id }).lean();
    const set = new Set(completions.map((c) => c.dateKey));
    const tz = req.user.timezone || 'UTC';
    res.json({ habit: enrichHabit(habit.toObject(), new Map([[String(habit._id), set]]), tz) });
  } catch (err) {
    next(err);
  }
}

export async function deleteHabit(req, res, next) {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    await HabitCompletion.deleteMany({ habitId: habit._id, userId: req.user._id });
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    next(err);
  }
}

export async function checkIn(req, res, next) {
  try {
    const { habitId, dateKey: bodyDateKey, completed = true } = req.body;
    const habit = await Habit.findOne({ _id: habitId, userId: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const tz = req.user.timezone || 'UTC';
    const dateKey = bodyDateKey || toDateKey(new Date(), tz);

    if (!completed) {
      await HabitCompletion.deleteOne({ habitId, userId: req.user._id, dateKey });
    } else {
      await HabitCompletion.findOneAndUpdate(
        { habitId, userId: req.user._id, dateKey },
        { habitId, userId: req.user._id, dateKey },
        { upsert: true, new: true }
      );
    }

    const completions = await HabitCompletion.find({ habitId, userId: req.user._id }).lean();
    const set = new Set(completions.map((c) => c.dateKey));
    res.json({ habit: enrichHabit(habit.toObject(), new Map([[String(habit._id), set]]), tz) });
  } catch (err) {
    next(err);
  }
}

export async function getHabitHistory(req, res, next) {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id }).lean();
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const days = Math.min(Number(req.query.days) || 90, 365);
    const completions = await HabitCompletion.find({ habitId: habit._id, userId: req.user._id })
      .sort({ dateKey: -1 })
      .limit(days)
      .lean();

    res.json({
      habitId: habit._id,
      completions: completions.map((c) => c.dateKey),
    });
  } catch (err) {
    next(err);
  }
}
