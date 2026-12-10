import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Terminal, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(identifier, password);
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login('elena@devconnect.dev', 'devconnect123');
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.error || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--border-color)] p-8 sm:p-12 flex flex-col justify-between bg-[var(--bg-card)]">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center">
            <Terminal className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl">DevConnect</span>
        </Link>

        <div className="my-12">
          <div className="kicker mb-3">EDITORIAL DEVELOPER NETWORK</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
            Welcome back to your engineering dispatch.
          </h1>
          <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
            Catch up on code reviews, real-time messages, collaboration requests, and shipped projects from developers you follow.
          </p>
        </div>

        <div className="kicker">JWT AUTH // SOCKET.IO PRESENCE // MONGODB</div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md editorial-card p-7 sm:p-8"
        >
          <div className="kicker mb-1">AUTHENTICATION</div>
          <h2 className="font-display text-2xl font-bold mb-6">Sign in to DevConnect</h2>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase mb-1.5 text-[var(--text-secondary)]">
                Email or Username
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="elena@devconnect.dev"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase mb-1.5 text-[var(--text-secondary)]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-[var(--text-primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-lime w-full py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2"
            >
              {loading ? 'Signing in...' : 'Sign in'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[var(--border-color)]">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] hover:brightness-95 text-xs font-mono font-semibold inline-flex items-center justify-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-[var(--accent-text)]" />
              One-Click Demo Login (Elena Vance)
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
            New to DevConnect?{' '}
            <Link to="/register" className="font-semibold text-[var(--text-primary)] underline underline-offset-4">
              Create your developer account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
