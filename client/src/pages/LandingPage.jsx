import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Terminal,
  ArrowUpRight,
  Code2,
  MessageSquare,
  Rocket,
  Sparkles,
  Users,
  GitBranch,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/feed" replace />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg">DevConnect</span>
            <span className="hidden sm:inline kicker ml-2 pl-2 border-l border-[var(--border-color)]">
              ISSUE 04 // INDEPENDENT TECH NETWORK
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#CCFF33]" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-sm font-medium border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              Sign in
            </Link>
            <Link to="/register" className="btn-lime px-4 py-2 rounded-xl text-sm inline-flex items-center gap-1.5">
              Join Network
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Asymmetric Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-color)]">
        <div className="absolute inset-0 hairline-grid opacity-35 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] mb-6">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              <span className="kicker text-[var(--text-primary)]">
                FOR BUILDERS, ARCHITECTS & OPEN-SOURCE TEAMS
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold leading-[1.03] tracking-tight">
              Show your code.
              <br />
              Share your journey.
              <br />
              <span className="inline-block px-3 py-0.5 mt-1 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)]">
                Build your network.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed">
              DevConnect blends the engineering depth of GitHub, the real-time pulse of Discord, and the career reach of LinkedIn into an independent, zero-noise editorial community.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="btn-lime px-6 py-3.5 rounded-xl text-sm sm:text-base inline-flex items-center gap-2"
              >
                Create Developer Profile
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 rounded-xl text-sm sm:text-base font-medium border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                Explore Live Demo
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-[var(--border-color)] grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="font-display text-2xl font-bold">Real-Time</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">Socket.IO chat & presence</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold">GitHub Sync</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">Live repos & activity</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold">AI Coach</div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">Profile & skill audits</div>
              </div>
            </div>
          </motion.div>

          {/* Editorial Dispatch Preview Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="editorial-card p-6 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-color)]">
                <span className="kicker">FEATURED DISPATCH // #014</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[var(--accent)] text-[var(--accent-ink)] font-semibold">
                  96% SKILL MATCH
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <img
                  src="https://api.dicebear.com/9.x/notionists/svg?seed=elenavance&backgroundColor=c8f63a"
                  alt="Elena Vance"
                  className="w-11 h-11 rounded-full border border-[var(--border-color)]"
                />
                <div>
                  <div className="font-display font-bold">Elena Vance</div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Staff Systems Architect • San Francisco
                  </div>
                </div>
              </div>

              <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                “Shipped a zero-overhead Socket.IO presence throttler that cut p99 socket CPU by 62%.”
              </p>

              <div className="mt-3 rounded-xl bg-[#141512] text-[#F4F2EC] p-4 font-mono text-xs overflow-x-auto border border-[#2B2D27]">
                <div className="text-[#C8F63A] mb-1.5">// presenceThrottle.ts</div>
                <pre>{`const emitTyping = createThrottle(150);
socket.emit('typing:start', { to: devId });`}</pre>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {['TypeScript', 'React 19', 'Socket.IO', 'MongoDB'].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Asymmetric Feature Bento */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="kicker mb-2">THE PLATFORM ARCHITECTURE</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Everything builders need, arranged with editorial clarity.
            </h2>
          </div>
          <Link to="/register" className="text-sm font-mono underline underline-offset-4">
            Start building your network →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {[
            {
              span: 'md:col-span-7',
              icon: Code2,
              kicker: '01 / FEED & CODE PLAYGROUND',
              title: 'Share architectures, runnable snippets & visual builds',
              desc: 'Post technical breakdowns with syntax-formatted code blocks, bookmark reference patterns, and test ideas live in the sandboxed Code Playground.',
            },
            {
              span: 'md:col-span-5',
              icon: MessageSquare,
              kicker: '02 / REAL-TIME SOCKET.IO',
              title: 'Instant 1-to-1 engineering chat',
              desc: 'Live online presence, typing indicators, read receipts, and persistent message history.',
            },
            {
              span: 'md:col-span-4',
              icon: Rocket,
              kicker: '03 / PROJECT SHOWCASE',
              title: 'Ship work that speaks',
              desc: 'Publish projects with screenshots, GitHub repos, live demos, and peer feedback.',
            },
            {
              span: 'md:col-span-4',
              icon: Users,
              kicker: '04 / SKILL MATCHING',
              title: 'Find your co-builders',
              desc: 'Filter by language, compatibility score, and open Collaboration Hub requests.',
            },
            {
              span: 'md:col-span-4',
              icon: Sparkles,
              kicker: '05 / GITHUB + AI ASSISTANT',
              title: 'Proof of work & profile polish',
              desc: 'Sync live GitHub repositories and get AI-powered headline and bio improvements.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className={`${card.span} editorial-card p-6 flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="kicker">{card.kicker}</span>
                    <div className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-bold mb-2">{card.title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-[var(--border-color)] py-8 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2 font-mono">
            <GitBranch className="w-3.5 h-3.5" />
            <span>DevConnect — Show your code. Share your journey. Build your network.</span>
          </div>
          <div className="font-mono">React • Tailwind • Framer Motion • Node • MongoDB • Socket.IO</div>
        </div>
      </footer>
    </div>
  );
}
