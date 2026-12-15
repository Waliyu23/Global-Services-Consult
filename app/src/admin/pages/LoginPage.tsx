import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { useAuth } from '@/admin/auth-context';
import { AdminSpinner, Field, inputClasses } from '@/admin/ui';
import AuthShell from '@/admin/pages/AuthShell';

export default function LoginPage() {
  const { status, signIn, signOut, email: signedInEmail } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from;
  const redirectTo = from && from.startsWith('/admin') && !from.startsWith('/admin/login') ? from : '/admin';

  if (status === 'admin') {
    return <Navigate to={redirectTo} replace />;
  }

  if (status === 'unconfigured') {
    return (
      <AuthShell title="Not connected" subtitle="The dashboard has not been connected to Supabase yet.">
        <p className="font-inter text-sm text-gsc-medium-gray">
          Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (see the README) and rebuild the site.
        </p>
      </AuthShell>
    );
  }

  if (status === 'loading' && !submitting) {
    return <AdminSpinner fullScreen />;
  }

  if (status === 'not-admin') {
    return (
      <AuthShell title="No admin access">
        <p className="mb-6 font-inter text-sm text-gsc-medium-gray">
          You are signed in as <strong>{signedInEmail}</strong>, but this account has not been given admin access.
        </p>
        <button type="button" className="admin-btn-primary w-full" onClick={() => void signOut()}>
          Sign in with another account
        </button>
      </AuthShell>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
      setPassword('');
    }
  };

  return (
    <AuthShell title="Sign in" subtitle="Manage opportunities and blog posts on globalservicesconsult.com.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-inter text-sm text-red-700" role="alert">
            {error}
          </div>
        )}
        <Field label="Email" htmlFor="email">
          <input
            id="email"
            type="email"
            autoComplete="username"
            autoFocus
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClasses}
            disabled={submitting}
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputClasses} pr-11`}
              disabled={submitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 admin-icon-btn"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        <button type="submit" className="admin-btn-primary w-full py-3" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
        <p className="text-center font-inter text-sm">
          <Link to="/admin/forgot-password" className="font-semibold text-gsc-blue hover:text-gsc-orange">
            Forgot your password?
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
