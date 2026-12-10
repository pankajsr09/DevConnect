import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

export default function CodeBlock({ code, language = 'javascript', filename = '' }) {
  const [copied, setCopied] = useState(false);
  if (!code) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-[#2B2D27] bg-[var(--code-bg)] text-[var(--code-text)] my-3">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#2B2D27] bg-[#141512]">
        <div className="flex items-center gap-2 text-xs font-mono text-[#9C9A91]">
          <Terminal className="w-3.5 h-3.5 text-[#C8F63A]" />
          <span>{filename || `snippet.${language}`}</span>
          <span className="px-1.5 py-0.5 rounded bg-[#232520] text-[#CCFF33] text-[10px] uppercase">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9C9A91] hover:text-[#CCFF33] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#CCFF33]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}
