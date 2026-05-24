import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Settings,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/app', label: 'Today', icon: LayoutDashboard, end: true },
  { to: '/app/habits', label: 'Habits', icon: ListChecks },
  { to: '/app/goals', label: 'Goals', icon: Target },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col pb-20 md:max-w-2xl md:pb-6 md:pt-4 lg:max-w-4xl lg:flex-row lg:gap-6 lg:px-6">
      <aside className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-200 bg-[var(--color-card)]/95 backdrop-blur lg:static lg:w-56 lg:shrink-0 lg:rounded-2xl lg:border lg:p-4 dark:border-slate-700">
        <div className="hidden px-2 pb-4 lg:block">
          <p className="text-lg font-bold tracking-tight">Momentum</p>
          <p className="text-xs text-[var(--color-muted)]">Hi, {user?.name?.split(' ')[0]}</p>
        </div>
        <nav className="flex justify-around px-2 py-2 lg:flex-col lg:gap-1 lg:px-0">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-xs font-medium transition lg:flex-row lg:gap-2 lg:text-sm ${
                  isActive
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'text-[var(--color-muted)] hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={logout}
            className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--color-muted)] hover:bg-red-50 hover:text-red-600 lg:mt-4 lg:flex dark:hover:bg-red-950/30"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </nav>
      </aside>

      <main className="flex-1 px-4 pt-4 lg:px-0">
        <Outlet />
      </main>
    </div>
  );
}
