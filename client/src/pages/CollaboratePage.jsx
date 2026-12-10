import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitPullRequest, Plus, X, Check, Clock } from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CollaboratePage() {
  const { user } = useAuth();
  const [collaborations, setCollaborations] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [applyTarget, setApplyTarget] = useState(null);
  const [applyForm, setApplyForm] = useState({ role: '', message: '' });
  const [form, setForm] = useState({
    title: '',
    summary: '',
    rolesNeeded: 'Frontend Engineer, Backend Engineer',
    techStack: 'React, Node.js, MongoDB',
    commitment: '8-10 hrs / week',
    stage: 'Prototype',
  });

  useEffect(() => {
    api.get('/collaborations').then(({ data }) => setCollaborations(data.collaborations || []));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/collaborations', form);
    setCollaborations((prev) => [data.collaboration, ...prev]);
    setShowModal(false);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyTarget) return;
    const { data } = await api.post(`/collaborations/${applyTarget._id}/apply`, applyForm);
    setCollaborations((prev) =>
      prev.map((c) => (c._id === applyTarget._id ? data.collaboration : c))
    );
    setApplyTarget(null);
    setApplyForm({ role: '', message: '' });
  };

  const handleReviewApp = async (collabId, appId, status) => {
    const { data } = await api.patch(`/collaborations/${collabId}/applications/${appId}`, { status });
    setCollaborations((prev) => prev.map((c) => (c._id === collabId ? data.collaboration : c)));
  };

  return (
    <AppShell kicker="TEAM FORMATION // CO-BUILDERS" title="Collaboration Hub">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Find engineering partners for open-source tools, hackathons, and indie SaaS launches.
          </p>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-lime px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Post Collaboration Brief
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {collaborations.map((c) => {
            const isCreator = user && String(c.creator?._id) === String(user._id);
            const hasApplied =
              user && c.applications?.some((a) => String(a.applicant?._id || a.applicant) === String(user._id));

            return (
              <div key={c._id} className="editorial-card p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Link to={`/profile/${c.creator?.username}`} className="flex items-center gap-2.5">
                      <Avatar src={c.creator?.avatar} name={c.creator?.name} size="sm" />
                      <div className="text-xs">
                        <div className="font-semibold">{c.creator?.name}</div>
                        <div className="font-mono text-[var(--text-secondary)]">@{c.creator?.username}</div>
                      </div>
                    </Link>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[var(--accent)] text-[var(--accent-ink)] font-semibold">
                      {c.stage}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold flex items-center gap-2">
                    <GitPullRequest className="w-4 h-4 text-[var(--accent-text)]" />
                    {c.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{c.summary}</p>

                  <div className="mt-4 space-y-2">
                    <div className="kicker">ROLES NEEDED</div>
                    <div className="flex flex-wrap gap-1.5">
                      {c.rolesNeeded?.map((r) => (
                        <span
                          key={r}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                    <Clock className="w-3.5 h-3.5" /> {c.commitment}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--border-color)]">
                  {isCreator ? (
                    <div className="space-y-2">
                      <div className="kicker">APPLICATIONS ({c.applications?.length || 0})</div>
                      {c.applications?.length === 0 ? (
                        <p className="text-xs text-[var(--text-secondary)]">No requests yet.</p>
                      ) : (
                        c.applications.map((app) => (
                          <div
                            key={app._id}
                            className="p-3 rounded-xl bg-[var(--bg-subtle)] flex items-start justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-semibold">
                                {app.applicant?.name} — <span className="font-mono">{app.role}</span>
                              </div>
                              <p className="text-[var(--text-secondary)] mt-0.5">{app.message}</p>
                            </div>
                            {app.status === 'pending' ? (
                              <div className="flex gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleReviewApp(c._id, app._id, 'accepted')}
                                  className="btn-lime px-2.5 py-1 rounded-lg text-[11px]"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReviewApp(c._id, app._id, 'declined')}
                                  className="px-2.5 py-1 rounded-lg border border-[var(--border-color)] text-[11px]"
                                >
                                  Decline
                                </button>
                              </div>
                            ) : (
                              <span className="font-mono uppercase text-[11px]">{app.status}</span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={hasApplied}
                      onClick={() => {
                        setApplyTarget(c);
                        setApplyForm({ role: c.rolesNeeded?.[0] || 'Contributor', message: '' });
                      }}
                      className={`w-full py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                        hasApplied ? 'bg-[var(--bg-subtle)] border border-[var(--border-color)]' : 'btn-lime'
                      }`}
                    >
                      {hasApplied ? <Check className="w-4 h-4" /> : null}
                      {hasApplied ? 'Request Sent' : 'Request to Collaborate'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="editorial-card w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">Post Collaboration Brief</h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Project Title"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <textarea
                required
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="What are you building and who do you need?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                value={form.rolesNeeded}
                onChange={(e) => setForm({ ...form, rolesNeeded: e.target.value })}
                placeholder="Roles needed (comma-separated)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                value={form.techStack}
                onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                placeholder="Tech stack"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <button type="submit" className="btn-lime w-full py-2.5 rounded-xl text-sm">
                Publish Brief
              </button>
            </form>
          </div>
        </div>
      )}

      {applyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="editorial-card w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">Join {applyTarget.title}</h3>
              <button type="button" onClick={() => setApplyTarget(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleApply} className="space-y-3 text-sm">
              <input
                required
                value={applyForm.role}
                onChange={(e) => setApplyForm({ ...applyForm, role: e.target.value })}
                placeholder="Role you're applying for"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <textarea
                required
                rows={3}
                value={applyForm.message}
                onChange={(e) => setApplyForm({ ...applyForm, message: e.target.value })}
                placeholder="Share relevant builds or how you'd like to contribute..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <button type="submit" className="btn-lime w-full py-2.5 rounded-xl text-sm">
                Send Collaboration Request
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
