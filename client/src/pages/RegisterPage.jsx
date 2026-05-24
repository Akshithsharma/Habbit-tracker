import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    setError('');
    try {
      await signup({
        name: data.name,
        email: data.email,
        password: data.password,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold">Create account</h1>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input className="input" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input className="input" type="email" {...register('email', { required: true })} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            className="input"
            type="password"
            {...register('password', { required: true, minLength: 8 })}
          />
          <p className="mt-1 text-xs text-[var(--color-muted)]">At least 8 characters</p>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create account'}
        </button>
        <p className="text-center text-sm text-[var(--color-muted)]">
          Have an account? <Link to="/login" className="text-[var(--color-accent)]">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
