import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { AuthContext, useAuth, type AuthContextValue, type AuthStatus } from '@/admin/auth-context';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { checkIsAdmin } from '@/admin/api';
import { AdminFullScreenMessage, AdminSpinner } from '@/admin/ui';

/** Signs an admin out after this long without any keyboard, mouse or touch activity. */
const IDLE_TIMEOUT_MS = 60 * 60 * 1000;

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [sessionResolved, setSessionResolved] = useState(false);
  // Result of the database admin check, remembered per user id.
  const [adminCheck, setAdminCheck] = useState<{ userId: string; result: 'admin' | 'not-admin' | 'error' } | null>(null);
  const [checkCounter, setCheckCounter] = useState(0);
  const userId = session?.user.id ?? null;

  let status: AuthStatus;
  if (!supabase) {
    status = 'unconfigured';
  } else if (!sessionResolved) {
    status = 'loading';
  } else if (!userId) {
    status = 'signed-out';
  } else if (adminCheck?.userId === userId) {
    status = adminCheck.result;
  } else {
    status = 'loading';
  }

  // Track the session. Supabase refreshes tokens automatically.
  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isMounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }
      setSession(data.session);
      setSessionResolved(true);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setSessionResolved(true);
      if (event === 'PASSWORD_RECOVERY') {
        // Defer: navigation must not run inside Supabase's auth callback.
        window.setTimeout(() => navigate('/admin/update-password', { replace: true }), 0);
      }
    });

    return () => {
      isMounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [navigate]);

  // Whenever the signed-in user changes, ask the database whether they are an admin.
  useEffect(() => {
    if (!userId) {
      return;
    }
    let isMounted = true;
    checkIsAdmin()
      .then((isAdmin) => {
        if (isMounted) {
          setAdminCheck({ userId, result: isAdmin ? 'admin' : 'not-admin' });
        }
      })
      .catch((error: unknown) => {
        console.error('Admin check failed.', error);
        if (isMounted) {
          setAdminCheck({ userId, result: 'error' });
        }
      });
    return () => {
      isMounted = false;
    };
  }, [userId, checkCounter]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      if (error.status === 429) {
        throw new Error('Too many sign-in attempts. Please wait a few minutes and try again.');
      }
      if (error.code === 'email_not_confirmed') {
        throw new Error('This email address has not been confirmed yet. Check your inbox for the confirmation link.');
      }
      // Deliberately vague: never reveal whether the email exists.
      throw new Error('Incorrect email or password.');
    }
  }, []);

  const signOut = useCallback(
    async (reason?: string) => {
      if (supabase) {
        await supabase.auth.signOut();
      }
      setSession(null);
      setAdminCheck(null);
      if (reason) {
        toast.info(reason);
      }
      navigate('/admin/login', { replace: true });
    },
    [navigate]
  );

  const refreshAdmin = useCallback(() => {
    setAdminCheck(null);
    setCheckCounter((value) => value + 1);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, session, email: session?.user.email ?? null, signIn, signOut, refreshAdmin }),
    [status, session, signIn, signOut, refreshAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Signs the admin out after a period of inactivity. */
function useIdleSignOut(enabled: boolean, signOut: AuthContextValue['signOut']) {
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const reset = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        void signOut('You were signed out after 60 minutes of inactivity.');
      }, IDLE_TIMEOUT_MS);
    };
    const events: (keyof WindowEventMap)[] = ['keydown', 'pointerdown', 'pointermove', 'scroll', 'touchstart'];
    events.forEach((name) => window.addEventListener(name, reset, { passive: true }));
    reset();
    return () => {
      window.clearTimeout(timer.current);
      events.forEach((name) => window.removeEventListener(name, reset));
    };
  }, [enabled, signOut]);
}

/** Renders its children only for signed-in admins. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { status, email, signOut, refreshAdmin } = useAuth();
  const location = useLocation();
  useIdleSignOut(status === 'admin', signOut);

  if (status === 'unconfigured') {
    return (
      <AdminFullScreenMessage title="Dashboard not connected">
        Supabase is not configured for this build. Set <code>VITE_SUPABASE_URL</code> and{' '}
        <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in the environment (see the README), then rebuild.
      </AdminFullScreenMessage>
    );
  }

  if (status === 'loading') {
    return <AdminSpinner fullScreen label="Checking your access..." />;
  }

  if (status === 'signed-out') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (status === 'error') {
    return (
      <AdminFullScreenMessage
        title="Could not verify access"
        actions={
          <>
            <button type="button" className="admin-btn-primary" onClick={refreshAdmin}>Try again</button>
            <button type="button" className="admin-btn-secondary" onClick={() => void signOut()}>Sign out</button>
          </>
        }
      >
        We could not reach the database to confirm your admin access. Check your connection and try again.
      </AdminFullScreenMessage>
    );
  }

  if (status === 'not-admin') {
    return (
      <AdminFullScreenMessage
        title="No admin access"
        actions={
          <button type="button" className="admin-btn-primary" onClick={() => void signOut()}>Sign out</button>
        }
      >
        You are signed in as <strong>{email}</strong>, but this account has not been given admin access. Ask the site
        owner to add you as an admin.
      </AdminFullScreenMessage>
    );
  }

  return <>{children}</>;
}
