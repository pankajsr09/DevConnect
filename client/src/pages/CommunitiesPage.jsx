import { useEffect, useState } from 'react';
import { Layers, Plus, Users, X, Send } from 'lucide-react';
import AppShell from '../components/AppShell';
import PostCard from '../components/PostCard';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CommunitiesPage() {
  const { user } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [selected, setSelected] = useState(null);
  const [posts, setPosts] = useState([]);
  const [postText, setPostText] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', category: 'Engineering', tags: '' });

  const loadCommunities = async () => {
    const { data } = await api.get('/communities');
    setCommunities(data.communities || []);
    if (!selected && data.communities?.length) {
      setSelected(data.communities[0]);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.get(`/communities/${selected._id}/posts`).then(({ data }) => setPosts(data.posts || []));
  }, [selected?._id]);

  const handleJoinToggle = async (communityId) => {
    const { data } = await api.post(`/communities/${communityId}/join`);
    setCommunities((prev) =>
      prev.map((c) => (c._id === communityId ? { ...c, members: data.members } : c))
    );
    if (selected?._id === communityId) {
      setSelected((s) => ({ ...s, members: data.members }));
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/communities', form);
    setCommunities((prev) => [...prev, data.community]);
    setSelected(data.community);
    setShowCreate(false);
    setForm({ name: '', description: '', category: 'Engineering', tags: '' });
  };

  const handlePostInCommunity = async (e) => {
    e.preventDefault();
    if (!postText.trim() || !selected) return;
    const { data } = await api.post('/posts', {
      content: postText,
      community: selected._id,
      tags: [selected.slug],
    });
    setPosts((prev) => [data.post, ...prev]);
    setPostText('');
  };

  return (
    <AppShell kicker="SPECIALIST CHAPTERS // COMMUNITIES" title="Programming Communities">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-sm text-[var(--text-secondary)]">
            Join focused developer chapters for React, Python, Java, AI Engineering, or spin up your own.
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="btn-lime px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Community
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {communities.map((comm) => {
            const isMember = user && comm.members?.some((m) => String(m) === String(user._id));
            const isSelected = selected?._id === comm._id;
            return (
              <div
                key={comm._id}
                onClick={() => setSelected(comm)}
                className={`editorial-card p-5 cursor-pointer transition-all ${
                  isSelected ? 'ring-2 ring-[var(--accent)]' : 'hover:border-[var(--text-secondary)]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="kicker">{comm.category}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--text-secondary)]">
                    <Users className="w-3.5 h-3.5" /> {comm.members?.length || 0}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base">{comm.name}</h3>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2">{comm.description}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJoinToggle(comm._id);
                  }}
                  className={`mt-4 w-full py-1.5 rounded-xl text-xs font-mono ${
                    isMember
                      ? 'bg-[var(--bg-subtle)] border border-[var(--border-color)]'
                      : 'btn-lime'
                  }`}
                >
                  {isMember ? 'Joined ✓' : 'Join Chapter'}
                </button>
              </div>
            );
          })}
        </div>

        {selected && (
          <div className="space-y-4">
            <div className="editorial-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="kicker">ACTIVE CHAPTER // /{selected.slug}</div>
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <Layers className="w-5 h-5" /> {selected.name}
                  </h2>
                </div>
              </div>
              <form onSubmit={handlePostInCommunity} className="flex gap-2">
                <input
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder={`Start a technical thread in ${selected.name}...`}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
                <button type="submit" className="btn-lime px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5" /> Post
                </button>
              </form>
            </div>

            {posts.map((p) => (
              <PostCard
                key={p._id}
                post={p}
                onUpdated={(u) => setPosts((prev) => prev.map((x) => (x._id === u._id ? u : x)))}
              />
            ))}
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="editorial-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">New Programming Community</h3>
              <button type="button" onClick={() => setShowCreate(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCommunity} className="space-y-3 text-sm">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Community Name (e.g. Rust & WebAssembly)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Category (Frontend, Backend, AI...)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What will members discuss and build?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="Tags (comma-separated)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <button type="submit" className="btn-lime w-full py-2.5 rounded-xl text-sm">
                Launch Community
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
