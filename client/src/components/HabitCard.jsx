import { Check, Flame } from 'lucide-react';

export default function HabitCard({ habit, onToggle, compact }) {
  const disabled = !habit.dueToday && !habit.completedToday;

  return (
    <div
      className={`card flex items-center gap-3 ${disabled && !compact ? 'opacity-60' : ''}`}
      style={{ borderLeftWidth: 4, borderLeftColor: habit.color || '#38BDF8' }}
    >
      <button
        type="button"
        disabled={disabled && !habit.completedToday}
        onClick={() => onToggle(habit)}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
          habit.completedToday
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 hover:border-[var(--color-accent)] dark:border-slate-600'
        }`}
        aria-label={habit.completedToday ? 'Mark incomplete' : 'Mark complete'}
      >
        {habit.completedToday && <Check className="h-5 w-5" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{habit.title}</p>
        {!compact && (
          <p className="text-xs text-[var(--color-muted)]">
            {habit.category} · {habit.frequency}
            {!habit.dueToday && ' · rest day'}
          </p>
        )}
      </div>

      {habit.streak > 0 && (
        <div className="flex items-center gap-1 text-sm font-medium text-amber-500">
          <Flame className="h-4 w-4" />
          {habit.streak}
        </div>
      )}
    </div>
  );
}
