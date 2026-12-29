import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(username.trim(), email.trim(), password);
      } else {
        await login(username.trim(), password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-surface border hairline rounded-2xl p-6 space-y-5 shadow-float">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-ink">
            {isRegister ? 'Create an account' : 'Log in'}
          </h1>
          <p className="text-xs text-ink-2">
            {isRegister
              ? 'Join LiberMapsPH to add libraries and post reviews.'
              : 'Sign in to manage libraries and write reviews.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="auth-username" className="block text-xs text-ink-2">
              Username
            </label>
            <input
              id="auth-username"
              type="text"
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          {isRegister && (
            <div className="space-y-1">
              <label htmlFor="auth-email" className="block text-xs text-ink-2">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-sm text-ink focus:outline-none focus:border-accent"
              />
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="auth-password" className="block text-xs text-ink-2">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-surface border hairline-strong text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          {error && <p className="text-xs text-closed">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-9 rounded-lg bg-accent text-accent-fg text-sm font-medium hover:bg-accent-hover disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}
          </button>
        </form>

        <p className="text-xs text-ink-3 text-center">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link to="/login" className="text-accent hover:underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              Need an account?{' '}
              <Link to="/register" className="text-accent hover:underline">
                Register
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
