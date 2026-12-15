import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/admin/auth-context';
import { AdminSpinner, Field, inputClasses } from '@/admin/ui';
import AuthShell from '@/admin/pages/AuthShell';

const MIN_PASSWORD_LENGTH = 12;

export default function UpdatePasswordPage() {
  const { status, session } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status === 'loading' && !session) {
    return <AdminSpinner fullScreen />;
  }

  if (!session) {
    return (
      <AuthShell title="Link expired" subtitle="This password link is invalid or has already been used.">
        <Link to="/admin/forgot-password" className="admin-btn-primary w-full">Request a new link</Link>
      </AuthShell>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    if (!supabase) {
      return;
    }
    setSubmitting(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setSubmitting(false);
    if (updateError) {
      setError(
        updateError.code === 'same_password'
          ? 'Choose a password different from your current one.'
          : updateError.code === 'weak_password'
            ? 'That password is too weak. Use a longer mix of words, numbers and symbols.'
            : updateError.message
      );
      return;
    }
    setPassword('');
    setConfirm('');
    toast.success('Your password has been updated.');
    navigate('/admin', { replace: true });
  };

  return (
    <AuthShell title="Choose a new password" subtitle={`For ${session.user.email}. Use at least ${MIN_PASSWORD_LENGTH} characters.`}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-inter text-sm text-red-700" role="alert">
            {error}
          </div>
        )}
        <Field label="New password" htmlFor="new-password">
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClasses}
            disabled={submitting}
          />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm-password">
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className={inputClasses}
            disabled={submitting}
          />
        </Field>
        <button type="submit" className="admin-btn-primary w-full py-3" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          Save new password
        </button>
      </form>
    </AuthShell>
  );
}
