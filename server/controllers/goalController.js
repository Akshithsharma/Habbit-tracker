import { Goal } from '../models/Goal.js';

function syncProgress(goal) {
  if (!goal.milestones?.length) return goal.progress;
  const done = goal.milestones.filter((m) => m.completed).length;
  goal.progress = Math.round((done / goal.milestones.length) * 100);
  if (goal.progress === 100 && goal.status === 'active') {
    goal.status = 'completed';
  }
  return goal.progress;
}

export async function listGoals(req, res, next) {
  try {
    const { status } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;

    const goals = await Goal.find(filter).sort({ updatedAt: -1 }).lean();
    res.json({ goals });
  } catch (err) {
    next(err);
  }
}

export async function createGoal(req, res, next) {
  try {
    const goal = await Goal.create({ ...req.body, userId: req.user._id });
    syncProgress(goal);
    await goal.save();
    res.status(201).json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function updateGoal(req, res, next) {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });

    const fields = ['title', 'description', 'deadline', 'progress', 'milestones', 'status'];
    for (const f of fields) {
      if (req.body[f] !== undefined) goal[f] = req.body[f];
    }
    if (req.body.milestones) syncProgress(goal);
    await goal.save();
    res.json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function deleteGoal(req, res, next) {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ message: 'Goal deleted' });
  } catch (err) {
    next(err);
  }
}

export async function toggleMilestone(req, res, next) {
  try {
    const { milestoneId, completed } = req.body;
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });

    const milestone = goal.milestones.id(milestoneId);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    milestone.completed = completed ?? !milestone.completed;
    syncProgress(goal);
    await goal.save();
    res.json({ goal });
  } catch (err) {
    next(err);
  }
}
