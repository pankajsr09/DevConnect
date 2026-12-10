import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Github,
  Linkedin,
  Globe,
  Edit3,
  Sparkles,
  UserPlus,
  UserCheck,
  MessageSquare,
  Star,
  GitFork,
  X,
  Upload,
  Check,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import Avatar from '../components/Avatar';
import PostCard from '../components/PostCard';
import api, { uploadImageFile } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { username } = useParams();
  const { user, updateUserState, refreshMe } = useAuth();
  const navigate = useNavigate();

  const targetUsername = username || user?.username;
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [githubData, setGithubData] = useState(null);
  const [aiAudit, setAiAudit] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [tab, setTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({});

  const isOwnProfile = user && profile && String(user._id) === String(profile._id);
  const isFollowing = user && profile && user.following?.some((f) => String(f._id || f) === String(profile._id));

  const loadProfile = async () => {
    if (!targetUsername) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${targetUsername}`);
      setProfile(data.developer);
      setPosts(data.posts || []);
      setProjects(data.projects || []);
      setEditForm({
        name: data.developer.name || '',
        headline: data.developer.headline || '',
        bio: data.developer.bio || '',
        location: data.developer.location || '',
        skills: (data.developer.skills || []).join(', '),
        primaryLanguage: data.developer.primaryLanguage || 'TypeScript',
        lookingForCollaborators: Boolean(data.developer.lookingForCollaborators),
        collaboratorNote: data.developer.collaboratorNote || '',
        githubUsername: data.developer.githubUsername || '',
        avatar: data.developer.avatar || '',
        coverImage: data.developer.coverImage || '',
        links: {
          github: data.developer.links?.github || '',
          linkedin: data.developer.links?.linkedin || '',
          portfolio: data.developer.links?.portfolio || '',
        },
      });

      const ghHandle = data.developer.githubUsername || data.developer.username;
      if (ghHandle) {
        api
          .get(`/github/${encodeURIComponent(ghHandle)}`)
          .then((res) => setGithubData(res.data))
          .catch(() => {});
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [targetUsername]);

  const handleRunAiAssistant = async () => {
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/profile-assistant');
      setAiAudit(data);
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiSuggestions = async () => {
    if (!aiAudit) return;
    const mergedSkills = Array.from(
      new Set([...(profile.skills || []), ...(aiAudit.recommendedSkills || []).slice(0, 2)])
    );
    const { data } = await api.put('/users/me', {
      headline: aiAudit.suggestedHeadline,
      bio: aiAudit.suggestedBio,
      skills: mergedSkills,
    });
    updateUserState(data.user);
    setProfile(data.user);
    setAiAudit(null);
  };

  const handleFollow = async () => {
    const { data } = await api.post(`/users/${profile._id}/follow`);
    if (user) updateUserState({ ...user, following: data.followingIds });
    loadProfile();
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/users/me', editForm);
    updateUserState(data.user);
    setProfile(data.user);
    setEditOpen(false);
    refreshMe();
    loadProfile();
  };

  const handleUploadAsset = async (field, file) => {
    if (!file) return;
    const url = await uploadImageFile(file);
    setEditForm((prev) => ({ ...prev, [field]: url }));
  };

  if (loading || !profile) {
    return (
      <AppShell kicker="DEVELOPER DOSSIER" title="Profile">
        <div className="editorial-card p-8 text-center font-mono text-sm">Loading profile...</div>
      </AppShell>
    );
  }

  return (
    <AppShell kicker={`DEVELOPER DOSSIER // @${profile.username}`} title={profile.name}>
      <div className="space-y-6">
        {/* Cover + Profile Header */}
        <section className="editorial-card overflow-hidden">
          <div
            className="h-44 sm:h-56 bg-[var(--bg-subtle)] bg-cover bg-center relative"
            style={
              profile.coverImage
                ? { backgroundImage: `url(${profile.coverImage})` }
                : undefined
            }
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>

          <div className="px-6 pb-6">
            <div className="-mt-12 relative flex flex-wrap items-end justify-between gap-4">
              <Avatar src={profile.avatar} name={profile.name} size="xl" online={profile.isOnline} />
              <div className="flex items-center gap-2.5 pt-2">
                {isOwnProfile ? (
                  <>
                    <button
                      type="button"
                      onClick={handleRunAiAssistant}
                      disabled={aiLoading}
                      className="btn-lime px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiLoading ? 'Analyzing...' : 'AI Profile Assistant'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditOpen(true)}
                      className="px-4 py-2 rounded-xl text-xs font-medium border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit Profile
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleFollow}
                      className={`px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 ${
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
                      onClick={() => navigate(`/messages?user=${profile._id}`)}
                      className="px-4 py-2 rounded-xl text-xs border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Message
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-2xl font-bold">{profile.name}</h2>
                <span className="text-xs font-mono text-[var(--text-secondary)]">@{profile.username}</span>
                {profile.lookingForCollaborators && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[var(--accent)] text-[var(--accent-ink)] font-semibold">
                    Open to Collaborators
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">{profile.headline}</p>
              {profile.bio && <p className="mt-3 text-sm leading-relaxed max-w-3xl">{profile.bio}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {profile.location || 'Remote'}
                </span>
                <span className="font-mono">
                  <strong className="text-[var(--text-primary)]">{profile.followers?.length || 0}</strong> Followers
                </span>
                <span className="font-mono">
                  <strong className="text-[var(--text-primary)]">{profile.following?.length || 0}</strong> Following
                </span>
                {profile.links?.github && (
                  <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
                    <Github className="w-3.5 h-3.5" /> GitHub
                  </a>
                )}
                {profile.links?.linkedin && (
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
                    <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                )}
                {profile.links?.portfolio && (
                  <a href={profile.links.portfolio} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]">
                    <Globe className="w-3.5 h-3.5" /> Portfolio
                  </a>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {profile.skills?.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg text-xs font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* AI Profile Assistant Result */}
        {aiAudit && (
          <section className="editorial-card p-6 border-2 border-[var(--accent)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <div className="kicker">AI PROFILE ASSISTANT</div>
                <h3 className="font-display text-lg font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent-text)]" />
                  Profile Strength: {aiAudit.completenessScore}/100
                </h3>
              </div>
              <button
                type="button"
                onClick={applyAiSuggestions}
                className="btn-lime px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                Apply AI Bio, Headline & Skills
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-2">
                <div className="font-mono uppercase text-[var(--text-secondary)]">Suggested Headline & Bio</div>
                <p className="font-semibold text-sm">{aiAudit.suggestedHeadline}</p>
                <p className="text-[var(--text-secondary)] leading-relaxed">{aiAudit.suggestedBio}</p>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] space-y-2">
                <div className="font-mono uppercase text-[var(--text-secondary)]">Actionable Recommendations</div>
                {aiAudit.suggestions.length === 0 ? (
                  <p className="text-[var(--accent-text)] font-medium">Your profile hits every editorial benchmark!</p>
                ) : (
                  <ul className="space-y-1.5 list-disc pl-4">
                    {aiAudit.suggestions.map((s, i) => (
                      <li key={i}>
                        <strong>{s.category}:</strong> {s.tip}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}

        {/* GitHub Live Integration Panel */}
        {githubData && (
          <section className="editorial-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="kicker">GITHUB INTEGRATION // {githubData.source?.toUpperCase()}</div>
                <h3 className="font-display text-lg font-bold flex items-center gap-2">
                  <Github className="w-4 h-4" /> @{githubData.profile?.login} Repositories
                </h3>
              </div>
              <div className="text-xs font-mono text-[var(--text-secondary)]">
                {githubData.profile?.public_repos} repos · {githubData.profile?.followers} followers
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(githubData.repos || []).slice(0, 3).map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-color)] hover:border-[var(--text-primary)] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="font-mono text-sm font-semibold truncate">{repo.name}</div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                      {repo.description || 'Open-source repository'}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                    <span>{repo.language || 'Code'}</span>
                    <span className="inline-flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3 h-3" /> {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="w-3 h-3" /> {repo.forks_count}
                      </span>
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Posts & Projects Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('posts')}
            className={`px-4 py-2 rounded-full text-xs font-mono ${
              tab === 'posts'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
            }`}
          >
            Dispatches ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`px-4 py-2 rounded-full text-xs font-mono ${
              tab === 'projects'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                : 'bg-[var(--bg-card)] border border-[var(--border-color)]'
            }`}
          >
            Projects ({projects.length})
          </button>
        </div>

        {tab === 'posts' ? (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard
                key={p._id}
                post={p}
                onUpdated={(updated) => setPosts((prev) => prev.map((x) => (x._id === updated._id ? updated : x)))}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <div key={proj._id} className="editorial-card p-5">
                <h4 className="font-display font-bold text-lg">{proj.title}</h4>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{proj.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {proj.techStack?.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--bg-subtle)]">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="editorial-card w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold">Edit Developer Profile</h3>
              <button type="button" onClick={() => setEditOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-mono cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Avatar Image
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadAsset('avatar', e.target.files?.[0])} />
                </label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-mono cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Cover Image
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadAsset('coverImage', e.target.files?.[0])} />
                </label>
              </div>

              <input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <input
                value={editForm.headline}
                onChange={(e) => setEditForm({ ...editForm, headline: e.target.value })}
                placeholder="Headline"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <textarea
                rows={3}
                value={editForm.bio}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                placeholder="Bio"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={editForm.location}
                  onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                  placeholder="Location"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
                />
                <input
                  value={editForm.githubUsername}
                  onChange={(e) => setEditForm({ ...editForm, githubUsername: e.target.value })}
                  placeholder="GitHub Username"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
                />
              </div>
              <input
                value={editForm.skills}
                onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                placeholder="Skills (comma-separated)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={editForm.links?.github || ''}
                  onChange={(e) => setEditForm({ ...editForm, links: { ...editForm.links, github: e.target.value } })}
                  placeholder="GitHub URL"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs"
                />
                <input
                  value={editForm.links?.linkedin || ''}
                  onChange={(e) => setEditForm({ ...editForm, links: { ...editForm.links, linkedin: e.target.value } })}
                  placeholder="LinkedIn URL"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs"
                />
                <input
                  value={editForm.links?.portfolio || ''}
                  onChange={(e) => setEditForm({ ...editForm, links: { ...editForm.links, portfolio: e.target.value } })}
                  placeholder="Portfolio URL"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-mono">
                <input
                  type="checkbox"
                  checked={editForm.lookingForCollaborators}
                  onChange={(e) => setEditForm({ ...editForm, lookingForCollaborators: e.target.checked })}
                />
                Open to project collaborations
              </label>

              <button type="submit" className="btn-lime w-full py-2.5 rounded-xl text-sm">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
