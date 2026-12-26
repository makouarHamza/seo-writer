import React, { useState, useEffect } from 'react';
import { X, LogOut, AlertCircle, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { updateOwnerCredentials } from '../utils/api';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string;
  username: string;
  authSource: 'env' | 'local';
  onCredentialsUpdated: (nextToken: string, nextUsername: string) => void;
  onSignOut: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  token,
  username,
  authSource,
  onCredentialsUpdated,
  onSignOut,
}) => {
  const [newUsername, setNewUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNewUsername(username);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setError(null);
      setSuccess(null);
    }
  }, [isOpen, username]);

  if (!isOpen) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!currentPassword) {
      setError('Enter your current password to save changes.');
      return;
    }
    if (!newUsername.trim()) {
      setError('Username cannot be empty.');
      return;
    }
    if (newPassword) {
      if (newPassword.length < 8) {
        setError('New password must be at least 8 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New password and confirmation do not match.');
        return;
      }
    }

    setSaving(true);
    try {
      const updated = await updateOwnerCredentials(token, {
        currentPassword,
        newUsername: newUsername.trim(),
        newPassword: newPassword || undefined,
      });
      onCredentialsUpdated(updated.token, updated.username);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess('Your login credentials have been updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update credentials.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0b1220]/60 flex items-center justify-center p-4 animate-fadeIn">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="bg-white w-full max-w-lg rounded-2xl border border-[#d5e3f1] shadow-xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#d5e3f1] flex items-center justify-between gap-4">
          <div>
            <h2 id="account-modal-title" className="text-lg font-bold text-[#0b1220]">
              Account &amp; Login
            </h2>
            <p className="text-xs text-[#64748b] mt-0.5">
              Signed in as <span className="font-semibold text-[#0b1220]">{username}</span>
              <span aria-hidden="true"> · </span>
              <span>{authSource === 'env' ? 'Environment secrets' : 'Editable local login'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-2 text-[#475569] hover:text-[#0b1220] hover:bg-[#f4f8fc] rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {authSource === 'env' ? (
            <div className="p-4 rounded-xl bg-[#eaf3fb] border border-[#d5e3f1] text-sm text-[#0b1220] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#2563eb] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Managed by environment secrets</p>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Your login is currently controlled by <code className="font-mono text-[#0b1220]">SEO_WRITER_USERNAME</code> and{' '}
                  <code className="font-mono text-[#0b1220]">SEO_WRITER_PASSWORD</code>. Update or remove them in Settings → Secrets to change credentials.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="acct-new-username"
                  className="block text-sm font-medium text-[#0b1220] mb-1.5"
                >
                  Username
                </label>
                <input
                  id="acct-new-username"
                  type="text"
                  autoComplete="username"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
                />
              </div>

              <div>
                <label
                  htmlFor="acct-current-password"
                  className="block text-sm font-medium text-[#0b1220] mb-1.5"
                >
                  Current password
                </label>
                <div className="relative">
                  <input
                    id="acct-current-password"
                    type={showCurrent ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Required to confirm changes"
                    className="w-full min-h-[42px] px-3.5 py-2 pr-11 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((prev) => !prev)}
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#475569] hover:text-[#0b1220] rounded-lg cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[#eaf3fb] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="acct-new-password"
                    className="block text-sm font-medium text-[#0b1220] mb-1.5"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <input
                      id="acct-new-password"
                      type={showNew ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Leave blank to keep"
                      className="w-full min-h-[42px] px-3.5 py-2 pr-10 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((prev) => !prev)}
                      aria-label={showNew ? 'Hide new password' : 'Show new password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#475569] hover:text-[#0b1220] rounded-lg cursor-pointer"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="acct-confirm-password"
                    className="block text-sm font-medium text-[#0b1220] mb-1.5"
                  >
                    Confirm new password
                  </label>
                  <input
                    id="acct-confirm-password"
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full min-h-[42px] px-3.5 py-2 bg-white border border-[#b6cde3] rounded-xl text-sm text-[#0b1220] placeholder:text-[#64748b] focus:outline-none focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[42px] px-5 py-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-60 text-white text-sm font-semibold rounded-xl cursor-pointer transition-colors"
                >
                  {saving ? 'Saving...' : 'Update Credentials'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#f4f8fc] border-t border-[#d5e3f1] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0b1220] bg-white border border-[#b6cde3] hover:bg-[#eaf3fb] rounded-xl cursor-pointer transition-colors min-h-[40px]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0b1220] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
