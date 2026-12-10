import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Newspaper,
  Compass,
  Users,
  MessageSquare,
  Rocket,
  Layers,
  GitPullRequest,
  Code2,
  Briefcase,
  Bell,
  User,
  Settings,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Terminal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import Avatar from './Avatar';

const NAV_GROUPS = [
  {
    label: 'DISPATCH',
    items: [
      { to: '/feed', label: 'Home Feed', icon: Newspaper },
      { to: '/explore', label: 'Explore & Match', icon: Compass },
      { to: '/network', label: 'My Network', icon: Users },
      { to: '/messages', label: 'Messages', icon: MessageSquare },
    ],
  },
  {
    label: 'BUILD & SHIP',
    items: [
      { to: '/projects', label: 'Projects', icon: Rocket },
      { to: '/communities', label: 'Communities', icon: Layers },
      { to: '/collaborate', label: 'Collab Hub', icon: GitPullRequest },
      { to: '/playground', label: 'Code Playground', icon: Code2 },
      { to: '/jobs', label: 'Job Board', icon: Briefcase },
    ],
  },
  {
    label: 'ACCOUNT',
    items: [
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
      { to: '/profile', label: 'Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function AppShell({ children, title, kicker, rightRail = null }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadNotifications } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const NavContent = () => (
    <div className="flex flex-col h-full justify-between py-5 px-4">
      <div>
        <Link to="/feed" className="flex items-center gap-2.5 px-2 mb-6 group">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center font-display font-bold shadow-sm">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-none">DevConnect</div>
            <div className="kicker text-[9px] mt-0.5">VOL. 04 // NETWORK</div>
          </div>
        </Link>

        <nav className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="kicker px-2.5 mb-2">{group.label}</div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    location.pathname === item.to ||
                    (item.to === '/profile' && location.pathname.startsWith('/profile'));
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {item.badge && unreadNotifications > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                            active
                              ? 'bg-[#141413] text-[#C8F63A]'
                              : 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          }`}
                        >
                          {unreadNotifications}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-[var(--border-color)] space-y-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <span>{theme === 'dark' ? 'DARK CHARCOAL' : 'WARM IVORY'}</span>
          {theme === 'dark' ? <Sun className="w-4 h-4 text-[#CCFF33]" /> : <Moon className="w-4 h-4" />}
        </button>

        {user && (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-[var(--bg-subtle)]">
            <Link to="/profile" className="flex items-center gap-2.5 min-w-0">
              <Avatar src={user.avatar} name={user.name} size="sm" online />
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{user.name}</div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                  @{user.username}
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[var(--border-color)] bg-[var(--bg-card)] sticky top-0 h-screen overflow-y-auto">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[var(--bg-card)] h-full overflow-y-auto z-10 border-r border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]"
            >
              <X className="w-5 h-5" />
            </button>
            <NavContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/90 backdrop-blur-md px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              {kicker && <div className="kicker">{kicker}</div>}
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/notifications"
              className="relative p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-[10px] font-mono font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              to="/messages"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-xs font-medium transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Chat
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="lg:hidden p-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#CCFF33]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="flex-1 px-4 sm:px-8 py-6 max-w-[1380px] w-full mx-auto">
          <div className={`grid gap-6 ${rightRail ? 'grid-cols-1 xl:grid-cols-12' : 'grid-cols-1'}`}>
            <main className={rightRail ? 'xl:col-span-8 min-w-0' : 'min-w-0'}>{children}</main>
            {rightRail && <aside className="xl:col-span-4 space-y-6">{rightRail}</aside>}
          </div>
        </div>
      </div>
    </div>
  );
}
