import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    category: { type: String, trim: true, maxlength: 40, default: 'General' },
    color: { type: String, default: '#38BDF8' },
    frequency: {
      type: String,
      enum: ['daily', 'weekdays', 'weekly'],
      default: 'daily',
    },
    frequencyDays: [{ type: Number, min: 0, max: 6 }],
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

habitSchema.index({ userId: 1, archived: 1 });

export const Habit = mongoose.model('Habit', habitSchema);
