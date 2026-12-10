import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Terminal, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    headline: '',
    primaryLanguage: 'TypeScript',
    skills: 'React, TypeScript, Node.js, Tailwind CSS',
    githubUsername: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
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

        <div className="my-10">
          <div className="kicker mb-3">DEVELOPER ONBOARDING</div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
            Claim your developer handle and showcase your stack.
          </h1>
          <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
            Your skills power DevConnect’s Developer Matching, Collaboration Hub, and personalized technical feed.
          </p>
        </div>

        <div className="kicker">SHOW YOUR CODE. SHARE YOUR JOURNEY.</div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg editorial-card p-7 sm:p-8"
        >
          <div className="kicker mb-1">NEW ACCOUNT</div>
          <h2 className="font-display text-2xl font-bold mb-6">Create your DevConnect profile</h2>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                  Full Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ada Lovelace"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                  Handle
                </label>
                <input
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="adalovelace"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ada@analytical.dev"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                  Password (6+ chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                Headline
              </label>
              <input
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="Full-Stack Engineer • Distributed Systems & React"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                  Primary Language
                </label>
                <select
                  value={form.primaryLanguage}
                  onChange={(e) => setForm({ ...form, primaryLanguage: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                >
                  {['TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'Rust', 'C++'].map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                  GitHub Username (Optional)
                </label>
                <input
                  value={form.githubUsername}
                  onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
                  placeholder="octocat"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase mb-1 text-[var(--text-secondary)]">
                Skills & Stack (comma-separated)
              </label>
              <input
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-lime w-full py-3 rounded-xl text-sm inline-flex items-center justify-center gap-2"
            >
              {loading ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[var(--text-primary)] underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
