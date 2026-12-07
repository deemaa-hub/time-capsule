import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logIn, signInWithGoogle, resetPassword } from '../../utils/authService';
import GoogleButton from '../shared/GoogleButton';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await logIn(email, password);
      navigate('/');
    } catch (err) {
      setError(mapFirebaseError(err.code));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      const message = mapFirebaseError(err.code);
      if (message) setError(message);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setResetStatus('');
    setIsResetting(true);

    try {
      await resetPassword(resetEmail.trim());
    } catch (err) {
      // same message either way, so nobody can probe which emails have accounts
    } finally {
      setResetStatus(
        "If that email has an account, we've sent a reset link to it."
      );
      setIsResetting(false);
    }
  };

  return (
    <section className="auth">
      <div className="auth__card">
        <p className="auth__eyebrow">welcome back</p>
        <h1>Log in</h1>
        <p className="auth__hint">
          Your sealed capsules are waiting where you left them.
        </p>

        <GoogleButton
          onClick={handleGoogle}
          disabled={isGoogleLoading || isSubmitting}
          label={isGoogleLoading ? 'Connecting…' : 'Continue with Google'}
        />

        <div className="auth__divider">
          <span>or</span>
        </div>

        <form onSubmit={handleSubmit} className="auth__form">
          <label className="field">
            <span className="field__label">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field__input"
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field__input"
              required
            />
          </label>

          {error && <p className="auth__error">{error}</p>}

          <button type="submit" className="auth__submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <button
          type="button"
          className="auth__forgot"
          onClick={() => {
            setShowReset(true);
            setResetEmail(email);
            setResetStatus('');
          }}
        >
          Forgot password?
        </button>

        <p className="auth__switch">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>

      {showReset && (
        <div
          className="confirm-modal"
          onClick={() => !isResetting && setShowReset(false)}
        >
          <div
            className="confirm-modal__card"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Reset your password</h3>
            <p>
              Enter your email and we'll send you a link to set a new
              password.
            </p>

            <form onSubmit={handleReset} className="auth__form">
              <label className="field">
                <span className="field__label">Email</span>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="field__input"
                  required
                />
              </label>

              {resetStatus && <p className="auth__error">{resetStatus}</p>}

              <div className="confirm-modal__actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setShowReset(false)}
                  disabled={isResetting}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="auth__submit"
                  disabled={isResetting}
                >
                  {isResetting ? 'Sending…' : 'Send reset link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function mapFirebaseError(code) {
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google window. Please allow pop-ups and try again.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.';
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}