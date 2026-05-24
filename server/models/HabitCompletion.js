import mongoose from 'mongoose';

const habitCompletionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  { timestamps: true }
);

habitCompletionSchema.index({ habitId: 1, dateKey: 1 }, { unique: true });
habitCompletionSchema.index({ userId: 1, dateKey: 1 });

export const HabitCompletion = mongoose.model('HabitCompletion', habitCompletionSchema);
