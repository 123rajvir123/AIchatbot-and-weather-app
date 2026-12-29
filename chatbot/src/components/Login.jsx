import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../lib/api.js';

const Login = ({ user, onLogin, onLogout }) => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      setError('Please enter both your name and email.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await apiFetch('/api/users', {
        method: 'POST',
        body: { name: cleanName, email: cleanEmail },
      });
      onLogin(data.user);
      navigate('/chat');
    } catch (err) {
      setError(err.message || 'Could not sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="page">
        <div className="auth-wrap card">
          <h1>You&apos;re signed in</h1>
          <p className="muted">
            Signed in as <strong>{user.name}</strong> ({user.email}).
          </p>
          <div className="auth-actions">
            <Link to="/chat" className="btn btn-primary">
              Continue to chat
            </Link>
            <button type="button" className="btn btn-ghost" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="auth-wrap card">
        <p className="eyebrow">Account</p>
        <h1>Sign in</h1>
        <p className="muted">
          Enter your name and email to personalise your experience. This demo sign-in does not use a
          password.
        </p>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="login-name">Name</label>
            <input
              id="login-name"
              className="field"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="e.g. Rajvir"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              className="field"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={120}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
