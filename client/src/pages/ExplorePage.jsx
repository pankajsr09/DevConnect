import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Sparkles, UserPlus, UserCheck, MessageSquare, Users } from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const LANGUAGES = ['All', 'TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'Rust'];

export default function ExplorePage() {
  const { user, updateUserState } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('directory');
  const [q, setQ] = useState('');
  const [language, setLanguage] = useState('All');
  const [skill, setSkill] = useState('');
  const [collaboratorsOnly, setCollaboratorsOnly] = useState(false);
  const [developers, setDevelopers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDirectory = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (language !== 'All') params.set('language', language);
      if (skill.trim()) params.set('skill', skill.trim());
      if (collaboratorsOnly) params.set('collaboratorsOnly', 'true');
      const { data } = await api.get(`/users?${params.toString()}`);
      setDevelopers(data.developers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDirectory();
  }, [language, collaboratorsOnly]);

  useEffect(() => {
    api
      .get('/users/matches/recommended')
      .then(({ data }) => setMatches(data.matches || []))
      .catch(() => {});
  }, []);

  const handleFollow = async (targetId) => {
    const { data } = await api.post(`/users/${targetId}/follow`);
    if (user) {
      updateUserState({ ...user, following: data.followingIds });
    }
  };

  const handleMessage = async (targetId) => {
    navigate(`/messages?user=${targetId}`);
  };

  const renderDevCard = (dev, matchMeta = null) => {
    const isMe = user && String(dev._id) === String(user._id);
    const isFollowing = user?.following?.some((f) => String(f._id || f) === String(dev._id));

    return (
      <div key={dev._id} className="editorial-card p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link to={`/profile/${dev.username}`} className="flex items-center gap-3 min-w-0">
              <Avatar src={dev.avatar} name={dev.name} size="md" online={dev.isOnline} />
              <div className="min-w-0">
                <div className="font-display font-bold truncate hover:underline">{dev.name}</div>
                <div className="text-xs font-mono text-[var(--text-secondary)] truncate">@{dev.username}</div>
              </div>
            </Link>

            {matchMeta ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[var(--accent)] text-[var(--accent-ink)] shrink-0">
                {matchMeta.score}% Match
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)] shrink-0">
                {dev.primaryLanguage}
              </span>
            )}
          </div>

          <p className="mt-3 text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
            {dev.headline}
          </p>

          {dev.lookingForCollaborators && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#C8F63A]/20 text-[var(--accent-text)] border border-[#C8F63A]/40">
              <Users className="w-3 h-3" />
              Open to Collaborations
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(dev.skills || []).slice(0, 5).map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]"
              >
                {s}
              </span>
            ))}
          </div>

          {matchMeta?.sharedSkills?.length > 0 && (
            <div className="mt-2.5 text-[11px] font-mono text-[var(--accent-text)]">
              Shared stack: {matchMeta.sharedSkills.join(', ')}
            </div>
          )}
        </div>

        {!isMe && (
          <div className="pt-3 border-t border-[var(--border-color)] flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleFollow(dev._id)}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                isFollowing
                  ? 'border border-[var(--border-color)] bg-[var(--bg-subtle)]'
                  : 'btn-lime'
              }`}
            >
              {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>
            <button
              type="button"
              onClick={() => handleMessage(dev._id)}
              className="px-3 py-2 rounded-xl border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] text-xs inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Message
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <AppShell kicker="DEVELOPER DISCOVERY // DIRECTORY & MATCHING" title="Explore Developers">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('directory')}
              className={`px-4 py-2 rounded-full text-xs font-mono transition-colors ${
                tab === 'directory'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
              }`}
            >
              Developer Directory
            </button>
            <button
              type="button"
              onClick={() => setTab('matches')}
              className={`px-4 py-2 rounded-full text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                tab === 'matches'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Smart Skill Matching
            </button>
          </div>
        </div>

        {tab === 'directory' ? (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadDirectory();
              }}
              className="editorial-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by name, handle, or role..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>

              <div className="md:col-span-3">
                <input
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  placeholder="Filter skill (e.g. React, Kafka)"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l === 'All' ? 'All Languages' : l}
                    </option>
                  ))}
                </select>
              </div>

              <label className="md:col-span-2 flex items-center gap-2 text-xs font-mono cursor-pointer">
                <input
                  type="checkbox"
                  checked={collaboratorsOnly}
                  onChange={(e) => setCollaboratorsOnly(e.target.checked)}
                  className="rounded accent-[#C8F63A]"
                />
                Collaborators
              </label>

              <button type="submit" className="btn-lime md:col-span-1 py-2 px-3 rounded-xl text-xs">
                Filter
              </button>
            </form>

            {loading ? (
              <div className="editorial-card p-8 text-center font-mono text-sm text-[var(--text-secondary)]">
                Scanning developer index...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {developers.map((dev) => renderDevCard(dev))}
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {matches.map((m) => renderDevCard(m.developer, m))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
