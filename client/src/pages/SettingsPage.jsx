import { useState } from 'react';
import { Sun, Moon, Shield, Save, Check } from 'lucide-react';
import AppShell from '../components/AppShell';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const { theme, setTheme } = useTheme();
  const [githubUsername, setGithubUsername] = useState(user?.githubUsername || '');
  const [emailNotifications, setEmailNotifications] = useState(
    user?.preferences?.emailNotifications ?? true
  );
  const [showOnlineStatus, setShowOnlineStatus] = useState(
    user?.preferences?.showOnlineStatus ?? true
  );
  const [profileVisibility, setProfileVisibility] = useState(
    user?.preferences?.profileVisibility || 'public'
  );
  const [savedMsg, setSavedMsg] = useState('');

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/users/me', {
      githubUsername,
      preferences: {
        theme,
        emailNotifications,
        showOnlineStatus,
        profileVisibility,
      },
    });
    updateUserState(data.user);
    setSavedMsg('Preferences saved!');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await api.post('/auth/change-password', passwords);
      setPwMsg('Password updated cleanly.');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg(err.response?.data?.error || 'Could not update password');
    }
  };

  return (
    <AppShell kicker="ACCOUNT PREFERENCES // CONFIG" title="Settings">
      <div className="max-w-2xl space-y-6">
        <form onSubmit={handleSavePreferences} className="editorial-card p-6 space-y-5">
          <div className="kicker">APPEARANCE & INTEGRATIONS</div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border text-left transition-all ${
                theme === 'light'
                  ? 'border-[var(--text-primary)] bg-[var(--bg-subtle)]'
                  : 'border-[var(--border-color)]'
              }`}
            >
              <Sun className="w-5 h-5 mb-2" />
              <div className="font-display font-bold text-sm">Warm Ivory (Light)</div>
              <div className="text-xs text-[var(--text-secondary)]">Editorial paper surface</div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border text-left transition-all ${
                theme === 'dark'
                  ? 'border-[var(--accent)] bg-[var(--bg-subtle)]'
                  : 'border-[var(--border-color)]'
              }`}
            >
              <Moon className="w-5 h-5 mb-2 text-[#CCFF33]" />
              <div className="font-display font-bold text-sm">Deep Charcoal (Dark)</div>
              <div className="text-xs text-[var(--text-secondary)]">Low-glare studio mode</div>
            </button>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase mb-1.5 text-[var(--text-secondary)]">
              GitHub Integration Handle
            </label>
            <input
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="e.g. vercel"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--border-color)]">
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Show live online presence in chat & feed</span>
              <input
                type="checkbox"
                checked={showOnlineStatus}
                onChange={(e) => setShowOnlineStatus(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between text-sm cursor-pointer">
              <span>Receive email digest for collaboration requests</span>
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.target.checked)}
              />
            </label>
            <div className="flex items-center justify-between text-sm">
              <span>Profile visibility</span>
              <select
                value={profileVisibility}
                onChange={(e) => setProfileVisibility(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs font-mono"
              >
                <option value="public">Public (Indexable)</option>
                <option value="network">Network Only</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button type="submit" className="btn-lime px-5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5">
              <Save className="w-4 h-4" /> Save Preferences
            </button>
            {savedMsg && (
              <span className="text-xs font-mono text-[var(--accent-text)] inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> {savedMsg}
              </span>
            )}
          </div>
        </form>

        <form onSubmit={handleChangePassword} className="editorial-card p-6 space-y-4">
          <div className="kicker flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" /> SECURITY
          </div>
          <h3 className="font-display font-bold text-lg">Update Password</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              placeholder="Current password"
              className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              placeholder="New password (6+ chars)"
              className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
            >
              Change Password
            </button>
            {pwMsg && <span className="text-xs font-mono text-[var(--text-secondary)]">{pwMsg}</span>}
          </div>
        </form>
      </div>
    </AppShell>
  );
}
