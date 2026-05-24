import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, updateProfile, logout } = useAuth();

  const setTheme = async (theme) => {
    await updateProfile({ theme });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="card space-y-4">
        <div>
          <p className="text-sm font-medium">Profile</p>
          <p className="text-lg font-semibold">{user?.name}</p>
          <p className="text-sm text-[var(--color-muted)]">{user?.email}</p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Theme</p>
          <div className="flex gap-2">
            {['light', 'dark', 'system'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`rounded-xl px-3 py-2 text-sm capitalize ${
                  user?.theme === t
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium">Timezone</p>
          <p className="text-sm text-[var(--color-muted)]">{user?.timezone}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full rounded-xl border border-red-200 py-2 text-sm font-medium text-red-600 dark:border-red-900"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
