import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Field, inputClasses } from '@/admin/ui';
import AuthShell from '@/admin/pages/AuthShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (!supabase) {
      setError('The dashboard is not connected to Supabase yet.');
      return;
    }
    setSubmitting(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/update-password`,
    });
    setSubmitting(false);
    if (resetError?.status === 429) {
      setError('Too many requests. Please wait a few minutes and try again.');
      return;
    }
    // Same message whether or not the account exists, so emails cannot be probed.
    setSent(true);
  };

  return (
    <AuthShell title="Reset password" subtitle="We'll email you a link to choose a new password.">
      {sent ? (
        <div className="space-y-6">
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-inter text-sm text-green-800" role="status">
            If an account exists for <strong>{email.trim()}</strong>, a reset link is on its way. The link works once
            and expires after a short time.
          </div>
          <Link to="/admin/login" className="admin-btn-secondary w-full">Back to sign in</Link>
        </div>
      ) : (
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
          <button type="submit" className="admin-btn-primary w-full py-3" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            Send reset link
          </button>
          <p className="text-center font-inter text-sm">
            <Link to="/admin/login" className="font-semibold text-gsc-blue hover:text-gsc-orange">Back to sign in</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
