import { useState } from 'react';
import toast from 'react-hot-toast';
import { User, Lock, Shield, Mail, Calendar, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { Avatar } from '../components/common/Avatar';
import { ROLE_LABELS } from '../utils/constants';
import { extractErrorMessage, formatDate } from '../utils/formatters';

export function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwErrors, setPwErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (event) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setNameError('Full name must be at least 2 characters.');
      return;
    }
    setNameError('');
    setSavingProfile(true);
    try {
      const updated = await authService.updateProfile({ name: name.trim() });
      updateUser(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!passwordForm.currentPassword) {
      nextErrors.currentPassword = 'Current password is required.';
    }
    if (
      passwordForm.newPassword.length < 8 ||
      !/[A-Z]/.test(passwordForm.newPassword) ||
      !/[a-z]/.test(passwordForm.newPassword) ||
      !/\d/.test(passwordForm.newPassword)
    ) {
      nextErrors.newPassword =
        'Must be 8+ characters with uppercase, lowercase, and a number.';
    }
    if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setPwErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingPassword(true);
    try {
      await authService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Account Summary Card */}
      <div className="surface-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar name={user?.name} role={user?.role} size="xl" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {user?.name}
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                user?.role === 'admin'
                  ? 'bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300'
                  : 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:bg-blue-500/15 dark:text-blue-300'
              }`}
            >
              <Shield className="h-3 w-3" />
              {ROLE_LABELS[user?.role] || user?.role}
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <Mail className="h-3.5 w-3.5" />
            {user?.email}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            Member since {formatDate(user?.createdAt)}
          </p>
        </div>
      </div>

      {/* Update Name */}
      <div className="surface-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Personal Information
          </h3>
        </div>
        <form onSubmit={handleProfileSave} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError('');
                }}
                className="input-field"
                aria-invalid={Boolean(nameError)}
              />
              {nameError && <p className="mt-1 text-xs text-rose-500">{nameError}</p>}
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Email address (read-only)
              </label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field cursor-not-allowed opacity-70"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className="btn-primary px-5 py-2 text-xs">
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>

      {/* Change Password */}
      <div className="surface-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-violet-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Change Password
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPasswords ? 'Hide' : 'Show'}
          </button>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="current-password"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Current password
            </label>
            <input
              id="current-password"
              type={showPasswords ? 'text' : 'password'}
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
              }
              className="input-field"
              autoComplete="current-password"
            />
            {pwErrors.currentPassword && (
              <p className="mt-1 text-xs text-rose-500">{pwErrors.currentPassword}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                New password
              </label>
              <input
                id="new-password"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                className="input-field"
                autoComplete="new-password"
              />
              {pwErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-500">{pwErrors.newPassword}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type={showPasswords ? 'text' : 'password'}
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                className="input-field"
                autoComplete="new-password"
              />
              {pwErrors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-500">{pwErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingPassword} className="btn-primary px-5 py-2 text-xs">
              {savingPassword ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
