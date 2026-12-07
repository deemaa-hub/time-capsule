import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateDisplayName, changePassword } from '../../utils/authService';
import { useToast } from '../../context/ToastContext';
import './CreateCapsule.css';
import './Auth.css';
import './Settings.css';

export default function Settings() {
  const { currentUser, refreshUser } = useAuth();
  const { showToast } = useToast();

  const hasPassword = currentUser.providerData.some(
    (p) => p.providerId === 'password'
  );

  const [name, setName] = useState(currentUser?.displayName || '');
  const [nameError, setNameError] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    setNameError('');

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Please enter a name with at least 2 characters.');
      return;
    }
    if (trimmed === currentUser.displayName) {
      setNameError("That's already your name.");
      return;
    }

    setIsSavingName(true);
    try {
      await updateDisplayName(trimmed);
      refreshUser();
      showToast('Name updated ✓');
    } catch (err) {
      setNameError('Something went wrong. Please try again.');
    } finally {
      setIsSavingName(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords don't match.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('Your new password must be different from the current one.');
      return;
    }

    setIsSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password changed ✓');
    } catch (err) {
      setPasswordError(mapPasswordError(err.code));
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <section className="settings">
      <div className="settings__intro">
        <p className="settings__eyebrow">your account</p>
        <h1>Settings</h1>
      </div>

      <form className="settings__card" onSubmit={handleNameSubmit}>
        <h2>Profile</h2>

        <div className="field">
          <span className="field__label">Email</span>
          <p className="settings__readonly">{currentUser.email}</p>
        </div>

        <label className="field">
          <span className="field__label">Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field__input"
            required
          />
        </label>

        {nameError && <p className="auth__error">{nameError}</p>}

        <div className="settings__actions">
          <button
            type="submit"
            className="btn-save"
            disabled={isSavingName}
          >
            {isSavingName ? 'Saving…' : 'Save name'}
          </button>
        </div>
      </form>

      {hasPassword ? (
        <form className="settings__card" onSubmit={handlePasswordSubmit}>
          <h2>Change password</h2>

          <label className="field">
            <span className="field__label">Current password</span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="field__input"
              autoComplete="current-password"
              required
            />
          </label>

          <label className="field">
            <span className="field__label">New password</span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="field__input"
              placeholder="At least 6 characters"
              autoComplete="new-password"
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Confirm new password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="field__input"
              autoComplete="new-password"
              required
            />
          </label>

          {passwordError && <p className="auth__error">{passwordError}</p>}

          <div className="settings__actions">
            <button
              type="submit"
              className="btn-save"
              disabled={isSavingPassword}
            >
              {isSavingPassword ? 'Saving…' : 'Change password'}
            </button>
          </div>
        </form>
      ) : (
        <div className="settings__card">
          <h2>Password</h2>
          <p className="settings__readonly">
            You signed in with Google, so your password is managed by your
            Google account.
          </p>
        </div>
      )}
    </section>
  );
}

function mapPasswordError(code) {
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Your current password is incorrect.';
    case 'auth/weak-password':
      return 'That new password is too weak.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/requires-recent-login':
      return 'Please log out and log in again, then retry.';
    default:
      return 'Something went wrong. Please try again.';
  }
}