import { Link } from 'react-router-dom';
import { CheckCircle2, Target, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen px-4 py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Momentum
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Habits that stick. Goals that move.
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-[var(--color-muted)]">
          A focused tracker for daily check-ins, honest streaks, and goal progress — without the
          clutter of ten apps in one.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/register" className="btn-primary px-6 py-3">
            Get started free
          </Link>
          <Link to="/login" className="btn-ghost border border-slate-200 px-6 py-3 dark:border-slate-700">
            Log in
          </Link>
        </div>

        <div className="mt-16 grid gap-4 text-left sm:grid-cols-3">
          {[
            { icon: CheckCircle2, title: 'One-tap check-in', text: 'Today view built for your phone.' },
            { icon: TrendingUp, title: 'Honest streaks', text: 'Timezone-aware, rest-day aware.' },
            { icon: Target, title: 'Goals + milestones', text: 'Progress that updates as you go.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card">
              <Icon className="mb-2 h-6 w-6 text-[var(--color-accent)]" />
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm text-[var(--color-muted)]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
