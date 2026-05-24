import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '../api/client';
import Modal from '../components/Modal';

function GoalCard({ goal, onToggleMilestone }) {
  return (
    <div className="card space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{goal.title}</p>
          {goal.deadline && (
            <p className="text-xs text-[var(--color-muted)]">
              Due {new Date(goal.deadline).toLocaleDateString()}
            </p>
          )}
        </div>
        <span className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--color-accent)]">
          {goal.progress}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className="h-full rounded-full bg-[var(--color-accent)] transition-all"
          style={{ width: `${goal.progress}%` }}
        />
      </div>
      {goal.milestones?.length > 0 && (
        <ul className="space-y-2">
          {goal.milestones.map((m) => (
            <li key={m._id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={m.completed}
                onChange={() => onToggleMilestone(goal._id, m._id, !m.completed)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span className={m.completed ? 'line-through text-[var(--color-muted)]' : ''}>
                {m.title}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function GoalsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [milestonesText, setMilestonesText] = useState('');
  const { register, handleSubmit, reset } = useForm();

  const { data } = useQuery({
    queryKey: ['goals'],
    queryFn: () => api.get('/api/goals?status=active').then((r) => r.data),
  });

  const createGoal = useMutation({
    mutationFn: (body) => api.post('/api/goals', body).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setOpen(false);
      reset();
      setMilestonesText('');
    },
  });

  const toggleMilestone = useMutation({
    mutationFn: ({ goalId, milestoneId, completed }) =>
      api.patch(`/api/goals/${goalId}/milestones`, { milestoneId, completed }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['goals'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const onCreate = (form) => {
    const milestones = milestonesText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean)
      .map((title) => ({ title, completed: false }));
    createGoal.mutate({
      ...form,
      deadline: form.deadline || undefined,
      milestones,
    });
  };

  const goals = data?.goals || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Goals</h1>
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      <div className="space-y-3">
        {goals.length === 0 ? (
          <div className="card text-center text-sm text-[var(--color-muted)]">
            Set a goal and break it into milestones.
          </div>
        ) : (
          goals.map((goal) => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onToggleMilestone={(goalId, milestoneId, completed) =>
                toggleMilestone.mutate({ goalId, milestoneId, completed })
              }
            />
          ))
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New goal">
        <form onSubmit={handleSubmit(onCreate)} className="space-y-3">
          <input className="input" placeholder="Goal title" {...register('title', { required: true })} />
          <input className="input" type="date" {...register('deadline')} />
          <textarea
            className="input min-h-[100px]"
            placeholder="Milestones (one per line)"
            value={milestonesText}
            onChange={(e) => setMilestonesText(e.target.value)}
          />
          <button type="submit" className="btn-primary w-full">
            Create goal
          </button>
        </form>
      </Modal>
    </div>
  );
}
