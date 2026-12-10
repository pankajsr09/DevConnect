import { useEffect, useState } from 'react';
import { Briefcase, MapPin, Plus, X, Check } from 'lucide-react';
import AppShell from '../components/AppShell';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: 'Remote',
    remote: true,
    type: 'Full-time',
    salaryRange: '$140k - $180k',
    techStack: 'React, TypeScript, Node.js',
    description: '',
  });

  const loadJobs = async () => {
    const params = new URLSearchParams();
    if (typeFilter !== 'All') params.set('type', typeFilter);
    if (remoteOnly) params.set('remote', 'true');
    const { data } = await api.get(`/jobs?${params.toString()}`);
    setJobs(data.jobs || []);
  };

  useEffect(() => {
    loadJobs();
  }, [typeFilter, remoteOnly]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/jobs', form);
    setJobs((prev) => [data.job, ...prev]);
    setShowModal(false);
  };

  const handleApply = async (id) => {
    const { data } = await api.post(`/jobs/${id}/apply`);
    setJobs((prev) => prev.map((j) => (j._id === id ? { ...j, applicants: data.applicants } : j)));
  };

  return (
    <AppShell kicker="CAREER DISPATCH // OPPORTUNITIES" title="Developer Job Board">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Full-time', 'Contract', 'Internship'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono ${
                  typeFilter === t
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                    : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
                }`}
              >
                {t}
              </button>
            ))}
            <label className="ml-2 inline-flex items-center gap-1.5 text-xs font-mono cursor-pointer">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
              />
              Remote only
            </label>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="btn-lime px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Post Opportunity
          </button>
        </div>

        <div className="space-y-4">
          {jobs.map((job) => {
            const applied = user && job.applicants?.some((id) => String(id) === String(user._id));
            return (
              <div key={job._id} className="editorial-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="kicker">{job.company}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]">
                      {job.type}
                    </span>
                    {job.remote && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[var(--accent)] text-[var(--accent-ink)] font-semibold">
                        REMOTE
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold flex items-center gap-2">
                    <Briefcase className="w-4 h-4" /> {job.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{job.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--text-secondary)] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.location}
                    </span>
                    <span>•</span>
                    <span className="text-[var(--text-primary)] font-semibold">{job.salaryRange}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {job.techStack?.map((t) => (
                      <span key={t} className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-[var(--bg-subtle)]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    disabled={applied}
                    onClick={() => handleApply(job._id)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                      applied ? 'bg-[var(--bg-subtle)] border border-[var(--border-color)]' : 'btn-lime'
                    }`}
                  >
                    {applied ? <Check className="w-4 h-4" /> : null}
                    {applied ? 'Applied' : 'Quick Apply'}
                  </button>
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
              <h3 className="font-display text-lg font-bold">Post Developer Role</h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Role Title"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Company"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
                />
                <input
                  value={form.salaryRange}
                  onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                  placeholder="Salary Range"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
                />
              </div>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Role expectations and engineering stack..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                value={form.techStack}
                onChange={(e) => setForm({ ...form, techStack: e.target.value })}
                placeholder="Tech stack (comma-separated)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <button type="submit" className="btn-lime w-full py-2.5 rounded-xl text-sm">
                Publish Role
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
