import { useState } from 'react';
import { AlertCircle, BookmarkCheck, BookmarkPlus, Check, Copy, ExternalLink, Globe, RefreshCw } from 'lucide-react';
import type { GroundingSource, LibraryItemType } from '../../types';
import { api } from '../../lib/api';

export function CopyButton({
  text,
  label = 'Copy',
  className = '',
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        copied
          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
          : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-white'
      } ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

export function SaveToLibraryButton({
  type,
  title,
  summary,
  content,
  tags = [],
  onSaved,
  label = 'Save',
}: {
  type: LibraryItemType;
  title: string;
  summary: string;
  content: string;
  tags?: string[];
  onSaved?: () => void;
  label?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const handleSave = async () => {
    if (status === 'saving' || status === 'saved') return;
    setStatus('saving');
    try {
      await api.saveToLibrary({ type, title, summary, content, tags });
      setStatus('saved');
      onSaved?.();
      setTimeout(() => setStatus('idle'), 2500);
    } catch {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 2500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSave}
      disabled={status === 'saving'}
      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        status === 'saved'
          ? 'bg-violet-500/20 border-violet-400/40 text-violet-200'
          : status === 'error'
          ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-violet-500/15 hover:border-violet-400/30 hover:text-white'
      }`}
    >
      {status === 'saved' ? (
        <BookmarkCheck className="w-3.5 h-3.5" />
      ) : (
        <BookmarkPlus className="w-3.5 h-3.5" />
      )}
      <span>
        {status === 'saving'
          ? 'Saving...'
          : status === 'saved'
          ? 'Saved'
          : status === 'error'
          ? 'Retry Save'
          : label}
      </span>
    </button>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-rose-950/35 border border-rose-500/30 text-rose-200"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <p className="text-sm leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}

export function LoadingCards({ count = 3, label = 'Analyzing live web & generating results...' }: { count?: number; label?: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-sm text-slate-300">
        <div className="w-4 h-4 rounded-full border-2 border-violet-400 border-t-transparent animate-spin shrink-0" />
        <span>{label}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="p-5 rounded-xl bg-[#0B0C14] border border-white/[0.08] space-y-3 animate-pulse"
          >
            <div className="h-3 w-28 rounded bg-white/10" />
            <div className="h-5 w-4/5 rounded bg-white/10" />
            <div className="h-3 w-full rounded bg-white/[0.06]" />
            <div className="h-3 w-2/3 rounded bg-white/[0.06]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function GroundingSources({ sources }: { sources: GroundingSource[] }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="p-5 rounded-xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Globe className="w-4 h-4 text-blue-400 shrink-0" />
        <h3>Verified Live Web Sources ({sources.length})</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {sources.map((src, i) => (
          <a
            key={`${src.uri}-${i}`}
            href={src.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.07] hover:border-blue-400/40 hover:bg-blue-500/[0.06] transition-colors group"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate group-hover:text-white">
                {src.title}
              </p>
              <p className="text-[11px] text-slate-400 truncate font-mono">{src.uri}</p>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-300 shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-1.5">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
        {title}
      </h2>
      <p className="text-sm sm:text-base text-slate-400 max-w-3xl leading-relaxed">
        {description}
      </p>
    </div>
  );
}
