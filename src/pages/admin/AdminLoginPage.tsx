import {ArrowLeft, Lock, ShieldCheck} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {useAdminAuth} from '../../context/AdminAuthContext';
import {ThemeToggle} from '../../components/ThemeToggle';

export function AdminLoginPage() {
  const {
    loading,
    setupRequired,
    authenticated,
    setupAdmin,
    loginWithPassword,
    loginWithGoogle,
    error: statusError,
  } = useAdminAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const destination =
    (location.state as {from?: string} | null)?.from || '/admin/dashboard';

  const [name, setName] = useState('Khaled Md Rabbi');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && authenticated) {
      navigate(destination, {replace: true});
    }
  }, [loading, authenticated, navigate, destination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.trim() || !password) {
      setFormError('Email and password are required.');
      return;
    }

    if (setupRequired) {
      if (password.length < 10) {
        setFormError('Admin password must be at least 10 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (setupRequired) {
        await setupAdmin({email: email.trim(), name: name.trim() || 'Admin', password});
      } else {
        await loginWithPassword({email: email.trim(), password});
      }
      navigate(destination, {replace: true});
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate(destination, {replace: true});
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-canvas px-4 py-8 text-ink">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>
        <ThemeToggle variant="compact" />
      </div>

      <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5 text-accent">
          {setupRequired ? (
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Lock className="h-5 w-5" aria-hidden="true" />
          )}
          <span className="font-mono text-xs">
            {setupRequired ? 'Initial Admin Setup' : 'Portfolio Admin'}
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
          {setupRequired ? 'Claim Admin Account' : 'Sign in to CMS'}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {setupRequired
            ? 'Create the first server-verified admin credential to manage projects, media, and portfolio content.'
            : 'Sign in with your server-verified administrator credentials.'}
        </p>

        {(formError || statusError) && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700 dark:text-red-300"
          >
            {formError || statusError}
          </div>
        )}

        {loading ? (
          <div className="mt-6 space-y-3">
            <div className="h-10 rounded-lg bg-surface-elevated animate-pulse" />
            <div className="h-10 rounded-lg bg-surface-elevated animate-pulse" />
            <div className="h-10 rounded-lg bg-surface-elevated animate-pulse" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {setupRequired && (
              <div>
                <label htmlFor="admin-name" className="block text-xs font-medium text-ink-muted">
                  Full Name
                </label>
                <input
                  id="admin-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-medium text-ink-muted">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-ink-muted">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={setupRequired ? 'new-password' : 'current-password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={setupRequired ? 'Minimum 10 characters' : 'Enter password'}
                className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>

            {setupRequired && (
              <div>
                <label htmlFor="admin-confirm" className="block text-xs font-medium text-ink-muted">
                  Confirm Password
                </label>
                <input
                  id="admin-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {submitting
                ? 'Authenticating…'
                : setupRequired
                  ? 'Create Admin Account'
                  : 'Sign In'}
            </button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-hairline" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-surface px-2 text-ink-subtle">or</span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full rounded-lg border border-hairline bg-surface-elevated px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/25 disabled:opacity-50"
            >
              Continue with Google
            </button>
          </form>
        )}
      </div>

      <p className="text-center text-xs text-ink-subtle">
        HTTP-only session cookies & server-side CSRF validation enabled.
      </p>
    </div>
  );
}
