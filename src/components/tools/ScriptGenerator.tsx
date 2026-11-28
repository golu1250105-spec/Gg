import { useEffect, useState } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import type { CrossToolDraft, ScriptGeneratorResponse, ToolId } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

const DURATIONS: Array<'30-second' | '60-second' | '3-minute' | '5-minute'> = [
  '30-second',
  '60-second',
  '3-minute',
  '5-minute',
];

const STYLES = [
  'Engaging & Suspenseful',
  'Funny & Witty',
  'Educational Deep-Dive',
  'High-Tension Mystery',
];

export function ScriptGenerator({
  draft,
  onNavigate,
}: {
  draft?: CrossToolDraft | null;
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [topic, setTopic] = useState(draft?.topic || '');
  const [duration, setDuration] = useState<'30-second' | '60-second' | '3-minute' | '5-minute'>(
    '60-second'
  );
  const [style, setStyle] = useState(STYLES[0]);
  const [language, setLanguage] = useState('Hinglish');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScriptGeneratorResponse | null>(null);

  useEffect(() => {
    if (draft?.topic) {
      setTopic(draft.topic);
    }
  }, [draft]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim()) {
      setError('Enter a video topic or title to write the script.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.generateScript({ topic, duration, style, language });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate script.');
    } finally {
      setLoading(false);
    }
  };

  const fullScriptText = result
    ? [
        `TITLE: ${result.topic}`,
        `DURATION: ${result.duration} | STYLE: ${result.style} | LANGUAGE: ${result.language}`,
        `\nOPENING HOOK:\n${result.openingHook}`,
        ...result.sections.map(
          (s) =>
            `\n[${s.timestamp}] ${s.sectionName}\nNarration: ${s.narration}\nVisual Cue: ${s.visualCue}\nPacing: ${s.pacingNote}`
        ),
        `\nCLOSING & CTA:\n${result.closingCta}`,
      ].join('\n')
    : '';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Script Generator"
        description="Write retention-focused 30s, 60s, 3-minute, and 5-minute scripts with strong opening hooks, B-roll cues, and natural pacing."
      />

      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Video Topic or Working Title</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Kya Mariana Trench ke neeche ek alag duniya hai?"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-300 block">Target Script Length</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DURATIONS.map((dur) => (
              <button
                key={dur}
                type="button"
                onClick={() => setDuration(dur)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  duration === dur
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                    : 'bg-[#050508] border border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {dur}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Writing Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {STYLES.map((s) => (
                <option key={s} value={s} className="bg-[#0B0C14]">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Spoken Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Hinglish" className="bg-[#0B0C14]">
                Hinglish (Conversational)
              </option>
              <option value="Hindi (Devanagari)" className="bg-[#0B0C14]">
                Hindi (Devanagari)
              </option>
              <option value="English" className="bg-[#0B0C14]">
                English
              </option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>{loading ? 'Writing...' : 'Write Script'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleGenerate()} />}
      {loading && <LoadingCards count={3} label="Structuring hook, timed narration, and visual cues..." />}

      {!loading && result && (
        <div className="space-y-5">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-violet-300 font-medium">{result.duration}</span>
                <span aria-hidden="true">·</span>
                <span>{result.style}</span>
                <span aria-hidden="true">·</span>
                <span>{result.language}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{result.estimatedWordCount} words</span>
              </div>
              <h3 className="text-lg font-semibold text-white">{result.topic}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <CopyButton text={fullScriptText} label="Copy Full Script" />
              <SaveToLibraryButton
                type="script"
                title={result.topic}
                summary={`${result.duration} · ${result.style} · ${result.language}`}
                content={fullScriptText}
                tags={[result.duration, result.language, 'Script']}
                label="Save Script"
              />
              <button
                type="button"
                onClick={() =>
                  onNavigate('seo', {
                    topic: result.topic,
                    context: result.openingHook,
                    sourceTool: 'script',
                  })
                }
                className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-blue-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Generate SEO</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-950/35 to-blue-950/25 border border-violet-500/30 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Opening Hook (0:00 – 0:05)
              </span>
              <CopyButton text={result.openingHook} label="Copy Hook" />
            </div>
            <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
              "{result.openingHook}"
            </p>
          </div>

          <div className="space-y-3">
            {result.sections.map((section, idx) => (
              <div
                key={`${section.timestamp}-${idx}`}
                className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono tabular-nums text-xs font-semibold text-blue-300">
                      {section.timestamp}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <h4 className="text-sm font-semibold text-white">{section.sectionName}</h4>
                  </div>
                  <CopyButton text={section.narration} label="Copy Lines" />
                </div>

                <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
                  {section.narration}
                </p>

                <div className="pt-3 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
                  <p>
                    <span className="text-slate-200 font-medium">Visual / B-Roll: </span>
                    {section.visualCue}
                  </p>
                  <p>
                    <span className="text-violet-300 font-medium">Pacing: </span>
                    {section.pacingNote}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">Closing & CTA</h4>
                <CopyButton text={result.closingCta} label="Copy CTA" />
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{result.closingCta}</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-2.5">
              <h4 className="text-sm font-semibold text-white">Editing & Retention Notes</h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 list-disc pl-4">
                {result.retentionTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
