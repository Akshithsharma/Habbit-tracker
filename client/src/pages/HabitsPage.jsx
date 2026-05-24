import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { api } from '../api/client';
import HabitCard from '../components/HabitCard';
import Modal from '../components/Modal';

const COLORS = ['#38BDF8', '#34D399', '#A78BFA', '#FB7185', '#FBBF24'];

export default function HabitsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { frequency: 'daily', color: COLORS[0], category: 'General' },
  });

  const { data } = useQuery({
    queryKey: ['habits'],
    queryFn: () => api.get('/api/habits').then((r) => r.data),
  });

  const checkIn = useMutation({
    mutationFn: ({ habitId, completed }) =>
      api.post('/api/habits/checkin', { habitId, completed }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  });

  const createHabit = useMutation({
    mutationFn: (body) => api.post('/api/habits', body).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] });
      setOpen(false);
      reset();
    },
  });

  const deleteHabit = useMutation({
    mutationFn: (id) => api.delete(`/api/habits/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  });

  const habits = data?.habits || [];

  const onCreate = (form) => {
    createHabit.mutate(form);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Habits</h1>
        <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      <div className="space-y-2">
        {habits.map((habit) => (
          <div key={habit._id || habit.id} className="relative">
            <HabitCard
              habit={habit}
              onToggle={(h) =>
                checkIn.mutate({
                  habitId: h._id || h.id,
                  completed: !h.completedToday,
                })
              }
            />
            <button
              type="button"
              className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
              onClick={() => deleteHabit.mutate(habit._id || habit.id)}
              aria-label="Delete habit"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New habit">
        <form onSubmit={handleSubmit(onCreate)} className="space-y-3">
          <input className="input" placeholder="Title" {...register('title', { required: true })} />
          <input className="input" placeholder="Category" {...register('category')} />
          <select className="input" {...register('frequency')}>
            <option value="daily">Daily</option>
            <option value="weekdays">Weekdays</option>
            <option value="weekly">Weekly (custom)</option>
          </select>
          <select className="input" {...register('color')}>
            {COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
            Create habit
          </button>
        </form>
      </Modal>
    </div>
  );
}
