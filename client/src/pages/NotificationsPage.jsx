import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Heart, MessageCircle, UserPlus, GitPullRequest, Mail } from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import api from '../api/client';
import { useSocket } from '../context/SocketContext';

const ICON_MAP = {
  follow: UserPlus,
  like: Heart,
  project_like: Heart,
  comment: MessageCircle,
  message: Mail,
  collaboration: GitPullRequest,
};

export default function NotificationsPage() {
  const { socket, setUnreadNotifications } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onNew = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    };
    socket.on('notification:new', onNew);
    return () => socket.off('notification:new', onNew);
  }, [socket]);

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadNotifications(0);
  };

  const markOneRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
    setUnreadNotifications((c) => Math.max(0, c - 1));
  };

  return (
    <AppShell kicker="ACTIVITY STREAM // ALERTS" title="Notifications">
      <div className="space-y-4 max-w-3xl">
        <div className="flex items-center justify-between">
          <span className="kicker">RECENT ACTIVITY ({notifications.length})</span>
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        </div>

        {loading ? (
          <div className="editorial-card p-8 text-center font-mono text-sm">Loading activity...</div>
        ) : notifications.length === 0 ? (
          <div className="editorial-card p-8 text-center text-sm text-[var(--text-secondary)]">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
            All caught up! New followers, likes, comments, messages, and collaboration alerts appear here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => {
              const Icon = ICON_MAP[n.type] || Bell;
              return (
                <Link
                  key={n._id}
                  to={n.link || '/feed'}
                  onClick={() => !n.read && markOneRead(n._id)}
                  className={`editorial-card p-4 flex items-start justify-between gap-4 transition-colors hover:border-[var(--text-primary)] ${
                    !n.read ? 'border-l-4 border-l-[var(--accent)]' : 'opacity-85'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Avatar src={n.actor?.avatar} name={n.actor?.name} size="sm" />
                    <div>
                      <div className="text-sm font-semibold flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                        {n.title}
                      </div>
                      {n.body && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{n.body}</p>}
                    </div>
                  </div>
                  {!n.read && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shrink-0 mt-1.5" />
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
