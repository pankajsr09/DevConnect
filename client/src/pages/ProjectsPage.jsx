import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Rocket,
  ExternalLink,
  Github,
  Heart,
  MessageCircle,
  Plus,
  X,
  Upload,
  Send,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import api, { uploadImageFile } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [techFilter, setTechFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [activeComments, setActiveComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});

  const [form, setForm] = useState({
    title: '',
    tagline: '',
    description: '',
    techStack: 'React, Node.js, MongoDB',
    githubUrl: '',
    liveUrl: '',
    screenshot: '',
  });
  const [uploading, setUploading] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const params = techFilter !== 'All' ? `?tech=${encodeURIComponent(techFilter)}` : '';
      const { data } = await api.get(`/projects${params}`);
      setProjects(data.projects || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [techFilter]);

  const handleUploadScreenshot = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      setForm((f) => ({ ...f, screenshot: url }));
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/projects', {
      ...form,
      screenshots: form.screenshot ? [form.screenshot] : [],
    });
    setProjects((prev) => [data.project, ...prev]);
    setShowModal(false);
    setForm({
      title: '',
      tagline: '',
      description: '',
      techStack: 'React, Node.js, MongoDB',
      githubUrl: '',
      liveUrl: '',
      screenshot: '',
    });
  };

  const handleLike = async (projectId) => {
    const { data } = await api.post(`/projects/${projectId}/like`);
    setProjects((prev) => prev.map((p) => (p._id === projectId ? { ...p, likes: data.likes } : p)));
  };

  const handleComment = async (e, projectId) => {
    e.preventDefault();
    const text = commentInputs[projectId];
    if (!text?.trim()) return;
    const { data } = await api.post(`/projects/${projectId}/comment`, { text });
    setProjects((prev) =>
      prev.map((p) => (p._id === projectId ? { ...p, comments: data.comments } : p))
    );
    setCommentInputs((c) => ({ ...c, [projectId]: '' }));
  };

  return (
    <AppShell kicker="SHIPPED BUILDS // GALLERY" title="Project Showcase">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'React', 'TypeScript', 'Python', 'Java', 'Socket.IO'].map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => setTechFilter(tech)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors ${
                  techFilter === tech
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                    : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
                }`}
              >
                {tech}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-lime px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Publish Project
          </button>
        </div>

        {loading ? (
          <div className="editorial-card p-8 text-center font-mono text-sm">Loading project showcase...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {projects.map((proj) => {
              const isLiked = user && proj.likes?.some((id) => String(id) === String(user._id));
              const openComments = activeComments[proj._id];
              return (
                <article key={proj._id} className="editorial-card overflow-hidden flex flex-col justify-between">
                  <div>
                    {proj.screenshots?.[0] && (
                      <div className="h-52 overflow-hidden border-b border-[var(--border-color)] bg-[var(--bg-subtle)]">
                        <img
                          src={proj.screenshots[0]}
                          alt={proj.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-6">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <Link
                          to={`/profile/${proj.owner?.username}`}
                          className="flex items-center gap-2.5 min-w-0"
                        >
                          <Avatar src={proj.owner?.avatar} name={proj.owner?.name} size="sm" />
                          <div className="text-xs truncate">
                            <span className="font-semibold">{proj.owner?.name}</span>{' '}
                            <span className="font-mono text-[var(--text-secondary)]">
                              @{proj.owner?.username}
                            </span>
                          </div>
                        </Link>
                        {proj.featured && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--accent)] text-[var(--accent-ink)]">
                            FEATURED
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-bold">{proj.title}</h3>
                      {proj.tagline && (
                        <p className="text-sm font-medium text-[var(--accent-text)] mt-1">{proj.tagline}</p>
                      )}
                      <p className="mt-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {proj.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {proj.techStack?.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[var(--border-color)] space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleLike(proj._id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono ${
                            isLiked
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                              : 'border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                          {proj.likes?.length || 0}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveComments((c) => ({ ...c, [proj._id]: !c[proj._id] }))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {proj.comments?.length || 0}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Github className="w-3.5 h-3.5" />
                            Repo
                          </a>
                        )}
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-lime inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Live
                          </a>
                        )}
                      </div>
                    </div>

                    {openComments && (
                      <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5">
                        {proj.comments?.map((c, idx) => (
                          <div key={c._id || idx} className="text-xs bg-[var(--bg-subtle)] p-2.5 rounded-xl">
                            <span className="font-semibold">{c.author?.name}: </span>
                            <span>{c.text}</span>
                          </div>
                        ))}
                        <form onSubmit={(e) => handleComment(e, proj._id)} className="flex gap-2">
                          <input
                            value={commentInputs[proj._id] || ''}
                            onChange={(e) =>
                              setCommentInputs((c) => ({ ...c, [proj._id]: e.target.value }))
                            }
                            placeholder="Share feedback on this build..."
                            className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-[var(--bg-primary)] border border-[var(--border-color)]"
                          />
                          <button type="submit" className="btn-lime px-3 py-1.5 rounded-xl text-xs">
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Publish Project Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="editorial-card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="kicker">SHOWCASE SUBMISSION</div>
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Rocket className="w-5 h-5" /> Publish Project
                </h2>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3.5">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Project Title"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
              />
              <input
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="One-line tagline"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
              />
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Architecture, problem solved, and key engineering takeaways..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
              />
              <input
                value={form.techStack}
                onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                placeholder="Tech stack (comma-separated)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  placeholder="GitHub Repo URL"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
                <input
                  value={form.liveUrl}
                  onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                  placeholder="Live Deployment URL"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-sm"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border-color)] text-xs font-mono cursor-pointer hover:bg-[var(--bg-subtle)]">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'Uploading...' : 'Upload Screenshot'}
                  <input type="file" accept="image/*" onChange={handleUploadScreenshot} className="hidden" />
                </label>
                {form.screenshot && <span className="text-xs font-mono text-[var(--accent-text)]">Screenshot attached ✓</span>}
              </div>

              <button type="submit" className="btn-lime w-full py-3 rounded-xl text-sm">
                Publish to Showcase
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
