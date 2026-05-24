import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import HabitCard from '../components/HabitCard';
import StatCard from '../components/StatCard';
export default function TodayPage() {
  const qc = useQueryClient();

  const { data: dashboard } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/api/analytics/dashboard').then((r) => r.data),
  });

  const { data: habitsData, isLoading } = useQuery({
    queryKey: ['habits'],
    queryFn: () => api.get('/api/habits').then((r) => r.data),
  });

  const checkIn = useMutation({
    mutationFn: ({ habitId, completed }) =>
      api.post('/api/habits/checkin', { habitId, completed }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      qc.invalidateQueries({ queryKey: ['weekly'] });
      qc.invalidateQueries({ queryKey: ['heatmap'] });
    },
  });

  const habits = habitsData?.habits || [];
  const dueToday = habits.filter((h) => h.dueToday);
  const sorted = [...dueToday, ...habits.filter((h) => !h.dueToday)];

  const toggle = (habit) => {
    checkIn.mutate({
      habitId: habit._id || habit.id,
      completed: !habit.completedToday,
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Today</h1>
        <p className="text-sm text-[var(--color-muted)]">
          {new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          label="Today's score"
          value={`${dashboard?.productivityScore ?? 0}%`}
          sub={`${dashboard?.habitsCompletedToday ?? 0}/${dashboard?.habitsDueToday ?? 0} habits`}
        />
        <StatCard label="Best streak" value={dashboard?.bestStreak ?? 0} sub="days" />
        <StatCard
          label="Goals"
          value={dashboard?.avgGoalProgress ?? 0}
          sub={`${dashboard?.activeGoals ?? 0} active · % avg`}
        />
      </div>

      {dashboard?.insight && (
        <div className="card border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)]/30 text-sm">
          {dashboard.insight}
        </div>
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[var(--color-muted)]">
          Check in
        </h2>
        {isLoading ? (
          <p className="text-sm text-[var(--color-muted)]">Loading habits…</p>
        ) : sorted.length === 0 ? (
          <div className="card text-center text-sm text-[var(--color-muted)]">
            No habits yet. Add your first habit to start building momentum.
          </div>
        ) : (
          <div className="space-y-2">
            {sorted.map((habit) => (
              <HabitCard key={habit._id || habit.id} habit={habit} onToggle={toggle} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
