import React, { useState } from 'react';
import { Eye, EyeOff, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { loginOwner, setupOwnerAccount } from '../utils/api';
import type { AuthSuccessResponse } from '../utils/api';

interface AuthGateProps {
  setupRequired: boolean;
  onAuthenticated: (response: AuthSuccessResponse) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ setupRequired, onAuthenticated }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim();
    if (!cleanUser) {
      setError('Please enter a username.');
      return;
    }
    if (!password) {
      setError('Please enter a password.');
      return;
    }

    if (setupRequired) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = setupRequired
        ? await setupOwnerAccount(cleanUser, password)
        : await loginOwner(cleanUser, password);
      onAuthenticated(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8fc] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand mark */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#0b1220] text-white mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1
            className="text-3xl font-bold tracking-tight text-[#0b1220]"
            style={{ fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif' }}
          >
            Seo Writer
          </h1>
          <p className="text-sm text-[#475569] mt-1.5">
            {setupRequired
              ? 'Set up your private owner username and password to get started.'
              : 'Sign in with your username and password to access your prompt workspace.'}
          </p>
        </div>

        {/* Auth Card */}
        <main className="bg-white border border-[#d5e3f1] rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-[#0b1220] mb-5">
            {setupRequired ? 'First-time account setup' : 'Owner sign in'}
          </h2>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-username"
                className="block text-sm font-medium text-[#0b1220] mb-1.5"
              >
                Username
              </label>
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={setupRequired ? 'Choose a username (e.g. editor)' : 'Enter your username'}
                disabled={submitting}
                className="w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors disabled:opacity-60"
              />
              {setupRequired && (
                <p className="text-xs text-[#64748b] mt-1">
                  3–40 characters using letters, numbers, dots, underscores, or hyphens.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-[#0b1220] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={setupRequired ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={setupRequired ? 'At least 8 characters' : 'Enter your password'}
                  disabled={submitting}
                  className="w-full min-h-[44px] px-3.5 py-2.5 pr-11 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#475569] hover:text-[#0b1220] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {setupRequired && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-sm font-medium text-[#0b1220] mb-1.5"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="auth-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    disabled={submitting}
                    className="w-full min-h-[44px] px-3.5 py-2.5 pr-11 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] transition-colors disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#475569] hover:text-[#0b1220] rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2"
            >
              <span>
                {submitting
                  ? setupRequired
                    ? 'Creating account...'
                    : 'Signing in...'
                  : setupRequired
                    ? 'Create Account'
                    : 'Sign In'}
              </span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </main>

        <p className="text-center text-xs text-[#64748b] mt-5 leading-relaxed">
          {setupRequired
            ? 'Your password is stored securely as a salted hash on the server. You can update it anytime in Account.'
            : 'Protected workspace · Session stays active in this browser tab until you sign out or reload.'}
        </p>
      </div>
    </div>
  );
};
