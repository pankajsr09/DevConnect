import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Image as ImageIcon, Send, Sparkles, Compass, X } from 'lucide-react';
import AppShell from '../components/AppShell';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import api, { uploadImageFile } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [scope, setScope] = useState('all');
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState([]);

  // Composer state
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('typescript');
  const [filename, setFilename] = useState('');
  const [posting, setPosting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadFeed = async (selectedScope = scope) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/posts?scope=${selectedScope}`);
      setPosts(data.posts || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed(scope);
  }, [scope]);

  useEffect(() => {
    api
      .get('/users/matches/recommended')
      .then(({ data }) => setMatches((data.matches || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setImage(url);
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      const { data } = await api.post('/posts', {
        content,
        image,
        tags,
        codeSnippet: showCode && code.trim() ? { code, language, filename } : undefined,
      });
      setPosts((prev) => [data.post, ...prev]);
      setContent('');
      setTags('');
      setImage('');
      setCode('');
      setFilename('');
      setShowCode(false);
    } finally {
      setPosting(false);
    }
  };

  const rightRail = (
    <>
      <div className="editorial-card p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="kicker">SKILL MATCHING</span>
          <Sparkles className="w-4 h-4 text-[var(--accent-text)]" />
        </div>
        <h3 className="font-display font-bold text-base mb-3">Recommended Collaborators</h3>
        <div className="space-y-3">
          {matches.map(({ developer, score, sharedSkills }) => (
            <div
              key={developer._id}
              className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] flex items-center justify-between gap-2"
            >
              <Link to={`/profile/${developer.username}`} className="flex items-center gap-2.5 min-w-0">
                <Avatar src={developer.avatar} name={developer.name} size="sm" online={developer.isOnline} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{developer.name}</div>
                  <div className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                    {sharedSkills.slice(0, 2).join(' · ') || developer.primaryLanguage}
                  </div>
                </div>
              </Link>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--accent)] text-[var(--accent-ink)] shrink-0">
                {score}%
              </span>
            </div>
          ))}
        </div>
        <Link
          to="/explore"
          className="mt-4 w-full py-2 rounded-xl border border-[var(--border-color)] text-xs font-mono flex items-center justify-center gap-1.5 hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <Compass className="w-3.5 h-3.5" />
          Open Developer Discovery
        </Link>
      </div>

      <div className="editorial-card p-5">
        <div className="kicker mb-2">QUICK LAUNCH</div>
        <h3 className="font-display font-bold text-base mb-2">Ship & Test</h3>
        <p className="text-xs text-[var(--text-secondary)] mb-4 leading-relaxed">
          Try live JS/HTML snippets in the Code Playground or polish your profile with the AI Profile Assistant.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/playground"
            className="py-2 px-3 rounded-xl text-xs font-medium text-center border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
          >
            Playground
          </Link>
          <Link
            to="/profile"
            className="btn-lime py-2 px-3 rounded-xl text-xs text-center"
          >
            AI Coach
          </Link>
        </div>
      </div>
    </>
  );

  return (
    <AppShell kicker="ISSUE DISPATCH // LIVE STREAM" title="Developer Feed" rightRail={rightRail}>
      <div className="space-y-5">
        {/* Composer */}
        <form onSubmit={handlePublish} className="editorial-card p-5">
          <div className="flex items-start gap-3">
            <Avatar src={user?.avatar} name={user?.name} size="md" online />
            <div className="flex-1 space-y-3">
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share a technical insight, architecture trade-off, or what you shipped today..."
                className="w-full p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm resize-y focus:outline-none focus:border-[var(--text-primary)]"
              />

              {showCode && (
                <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        value={filename}
                        onChange={(e) => setFilename(e.target.value)}
                        placeholder="filename.ts"
                        className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-mono w-36"
                      />
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-xs font-mono"
                      >
                        {['typescript', 'javascript', 'python', 'java', 'rust', 'go', 'bash'].map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button type="button" onClick={() => setShowCode(false)} className="p-1 text-[var(--text-secondary)]">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="// Paste your code snippet..."
                    className="w-full p-3 rounded-lg bg-[#141512] text-[#F4F2EC] font-mono text-xs border border-[#2B2D27]"
                  />
                </div>
              )}

              {image && (
                <div className="relative inline-block">
                  <img src={image} alt="Upload preview" className="max-h-48 rounded-xl border border-[var(--border-color)]" />
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setShowCode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
                      showCode
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-transparent font-semibold'
                        : 'border-[var(--border-color)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Code Snippet
                  </button>

                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {uploading ? 'Uploading...' : 'Image'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>

                  <input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="Tags: React, AI, Perf"
                    className="px-3 py-1.5 rounded-xl text-xs bg-[var(--bg-primary)] border border-[var(--border-color)] w-44"
                  />
                </div>

                <button
                  type="submit"
                  disabled={posting || !content.trim()}
                  className="btn-lime px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {posting ? 'Publishing...' : 'Publish Dispatch'}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Feed Scope Tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'All Dispatches' },
            { id: 'following', label: 'Following' },
            { id: 'bookmarked', label: 'Bookmarked' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScope(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-mono transition-colors ${
                scope === tab.id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                  : 'bg-[var(--bg-card)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Feed Stream */}
        {loading ? (
          <div className="editorial-card p-8 text-center text-sm font-mono text-[var(--text-secondary)]">
            Loading developer dispatches...
          </div>
        ) : posts.length === 0 ? (
          <div className="editorial-card p-8 text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              No posts in this view yet. Follow more developers or publish the first dispatch!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
                }
                onDeleted={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
