import { useEffect, useState } from 'react';
import { Play, Save, GitFork, Heart, Terminal, Code2 } from 'lucide-react';
import AppShell from '../components/AppShell';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function PlaygroundPage() {
  const { user } = useAuth();
  const [snippets, setSnippets] = useState([]);
  const [title, setTitle] = useState('Reactive Signal Experiment');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(
    `const devs = ['Elena', 'Marcus', 'Aria', 'Soren'];\nconsole.log('Active builders:', devs.join(' · '));\nconsole.log('Sum of squares:', [1, 2, 3, 4].map(n => n * n).reduce((a, b) => a + b, 0));`
  );
  const [consoleOutput, setConsoleOutput] = useState([]);
  const [htmlPreview, setHtmlPreview] = useState('');

  useEffect(() => {
    api.get('/snippets').then(({ data }) => setSnippets(data.snippets || []));
  }, []);

  const runCode = () => {
    if (language === 'html') {
      setHtmlPreview(code);
      setConsoleOutput(['Rendered HTML preview below.']);
      return;
    }

    setHtmlPreview('');
    const logs = [];
    const customConsole = {
      log: (...args) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
      error: (...args) => logs.push('ERROR: ' + args.join(' ')),
    };
    try {
      const fn = new Function('console', code);
      fn(customConsole);
      setConsoleOutput(logs.length ? logs : ['Executed cleanly (no console output).']);
    } catch (err) {
      setConsoleOutput([`Runtime Error: ${err.message}`]);
    }
  };

  const saveSnippet = async () => {
    const { data } = await api.post('/snippets', {
      title,
      language,
      code,
      description: 'Shared from DevConnect Code Playground',
    });
    setSnippets((prev) => [data.snippet, ...prev]);
  };

  const handleFork = async (id) => {
    const { data } = await api.post(`/snippets/${id}/fork`);
    setSnippets((prev) => [data.snippet, ...prev]);
    setTitle(data.snippet.title);
    setLanguage(data.snippet.language);
    setCode(data.snippet.code);
  };

  const handleLike = async (id) => {
    const { data } = await api.post(`/snippets/${id}/like`);
    setSnippets((prev) => prev.map((s) => (s._id === id ? { ...s, likes: data.likes } : s)));
  };

  return (
    <AppShell kicker="SANDBOX RUNNER // SNIPPETS" title="Code Playground">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Editor & Runner */}
        <div className="xl:col-span-7 space-y-4">
          <div className="editorial-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="font-display font-bold text-lg bg-transparent border-b border-[var(--border-color)] pb-1 focus:outline-none flex-1 min-w-[200px]"
              />
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs font-mono bg-[var(--bg-subtle)] border border-[var(--border-color)]"
                >
                  <option value="javascript">javascript</option>
                  <option value="html">html</option>
                </select>
                <button type="button" onClick={runCode} className="btn-lime px-3.5 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5" /> Run
                </button>
                <button
                  type="button"
                  onClick={saveSnippet}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-mono border border-[var(--border-color)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> Share
                </button>
              </div>
            </div>

            <textarea
              rows={11}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#141512] text-[#F4F2EC] font-mono text-xs sm:text-sm border border-[#2B2D27] focus:outline-none"
            />

            <div className="rounded-xl bg-[#0D0E0C] text-[#CCFF33] p-4 font-mono text-xs border border-[#2B2D27]">
              <div className="flex items-center gap-1.5 text-[#9C9A91] mb-2">
                <Terminal className="w-3.5 h-3.5" /> OUTPUT
              </div>
              {consoleOutput.length === 0 ? (
                <div className="text-[#9C9A91]">Click Run to execute snippet.</div>
              ) : (
                consoleOutput.map((line, i) => <div key={i}>{line}</div>)
              )}
            </div>

            {htmlPreview && (
              <iframe
                title="HTML Preview"
                sandbox=""
                srcDoc={htmlPreview}
                className="w-full h-48 rounded-xl border border-[var(--border-color)] bg-white"
              />
            )}
          </div>
        </div>

        {/* Community Snippets */}
        <div className="xl:col-span-5 space-y-3">
          <div className="kicker">COMMUNITY SNIPPETS ({snippets.length})</div>
          {snippets.map((s) => {
            const liked = user && s.likes?.some((id) => String(id) === String(user._id));
            return (
              <div key={s._id} className="editorial-card p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTitle(s.title);
                      setLanguage(s.language);
                      setCode(s.code);
                    }}
                    className="font-display font-bold text-sm hover:underline text-left flex items-center gap-1.5"
                  >
                    <Code2 className="w-4 h-4 text-[var(--accent-text)]" />
                    {s.title}
                  </button>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[var(--bg-subtle)]">
                    {s.language}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  by @{s.author?.username} · {s.description}
                </p>
                <div className="flex items-center justify-between pt-1 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLike(s._id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                        liked ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <Heart className="w-3 h-3" /> {s.likes?.length || 0}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFork(s._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] hover:brightness-95"
                    >
                      <GitFork className="w-3 h-3" /> Fork ({s.forks || 0})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTitle(s.title);
                      setLanguage(s.language);
                      setCode(s.code);
                    }}
                    className="underline text-[var(--text-secondary)]"
                  >
                    Load in editor
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
