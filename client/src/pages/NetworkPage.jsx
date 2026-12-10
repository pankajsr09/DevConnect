import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, MessageSquare, UserMinus } from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function NetworkPage() {
  const { user, updateUserState } = useAuth();
  const [tab, setTab] = useState('following');
  const [network, setNetwork] = useState({ followers: [], following: [] });
  const [loading, setLoading] = useState(true);

  const loadNetwork = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users/network/me');
      setNetwork(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNetwork();
  }, []);

  const handleUnfollow = async (targetId) => {
    const { data } = await api.post(`/users/${targetId}/follow`);
    if (user) updateUserState({ ...user, following: data.followingIds });
    loadNetwork();
  };

  const list = tab === 'following' ? network.following : network.followers;

  return (
    <AppShell kicker="CONNECTIONS // GRAPH" title="My Network">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="editorial-card p-5">
            <div className="kicker">FOLLOWING</div>
            <div className="font-display text-3xl font-bold mt-1">{network.following.length}</div>
          </div>
          <div className="editorial-card p-5">
            <div className="kicker">FOLLOWERS</div>
            <div className="font-display text-3xl font-bold mt-1">{network.followers.length}</div>
          </div>
          <div className="editorial-card p-5 flex items-center justify-between">
            <div>
              <div className="kicker">DISCOVER</div>
              <div className="text-sm font-semibold mt-1">Expand your graph</div>
            </div>
            <Link to="/explore" className="btn-lime px-4 py-2 rounded-xl text-xs">
              Explore
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('following')}
            className={`px-4 py-2 rounded-full text-xs font-mono ${
              tab === 'following'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
            }`}
          >
            Following ({network.following.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('followers')}
            className={`px-4 py-2 rounded-full text-xs font-mono ${
              tab === 'followers'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
            }`}
          >
            Followers ({network.followers.length})
          </button>
        </div>

        {loading ? (
          <div className="editorial-card p-8 text-center font-mono text-sm">Loading network...</div>
        ) : list.length === 0 ? (
          <div className="editorial-card p-8 text-center text-sm text-[var(--text-secondary)]">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-60" />
            No developers in this list yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((dev) => (
              <div key={dev._id} className="editorial-card p-5 flex items-center justify-between gap-4">
                <Link to={`/profile/${dev.username}`} className="flex items-center gap-3 min-w-0">
                  <Avatar src={dev.avatar} name={dev.name} size="md" online={dev.isOnline} />
                  <div className="min-w-0">
                    <div className="font-display font-bold truncate hover:underline">{dev.name}</div>
                    <div className="text-xs font-mono text-[var(--text-secondary)] truncate">@{dev.username}</div>
                    <div className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{dev.headline}</div>
                  </div>
                </Link>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/messages?user=${dev._id}`}
                    className="p-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
                    title="Message"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Link>
                  {tab === 'following' && (
                    <button
                      type="button"
                      onClick={() => handleUnfollow(dev._id)}
                      className="p-2 rounded-xl border border-[var(--border-color)] hover:text-red-500"
                      title="Unfollow"
                    >
                      <UserMinus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
