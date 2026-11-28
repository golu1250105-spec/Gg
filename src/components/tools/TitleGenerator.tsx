import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { CrossToolDraft, TitleGeneratorResponse, ToolId } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

export function TitleGenerator({
  draft,
  onNavigate,
}: {
  draft?: CrossToolDraft | null;
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [topic, setTopic] = useState(draft?.topic || '');
  const [languageMix, setLanguageMix] = useState('Mix of Hindi (Devanagari) and Hinglish');
  const [tone, setTone] = useState('Curiosity-Driven & Honest');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TitleGeneratorResponse | null>(null);

  useEffect(() => {
    if (draft?.topic) {
      setTopic(draft.topic);
    }
  }, [draft]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim()) {
      setError('Enter your video topic to generate 10 Hindi & Hinglish titles.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.generateTitles({ topic, languageMix, tone });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate titles.');
    } finally {
      setLoading(false);
    }
  };

  const allTitlesText = result
    ? result.titles.map((t) => `${t.number}. [${t.language}] ${t.title}`).join('\n')
    : '';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Title Generator"
        description="Generate 10 high-curiosity Hindi and Hinglish YouTube titles engineered for clicks without misleading viewers."
      />

      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Video Topic or Core Premise</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Why NASA wants to build a nuclear reactor on the Moon"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Language Mix</label>
            <select
              value={languageMix}
              onChange={(e) => setLanguageMix(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Mix of Hindi (Devanagari) and Hinglish" className="bg-[#0B0C14]">
                Mix of Hindi & Hinglish (5 + 5)
              </option>
              <option value="Hinglish (Roman Hindi + English)" className="bg-[#0B0C14]">
                Hinglish Only
              </option>
              <option value="Pure Hindi (Devanagari script)" className="bg-[#0B0C14]">
                Hindi (Devanagari) Only
              </option>
            </select>
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Curiosity Angle</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Curiosity-Driven & Honest" className="bg-[#0B0C14]">
                Curiosity-Driven & Honest
              </option>
              <option value="Mystery & Suspense" className="bg-[#0B0C14]">
                Mystery & Suspense
              </option>
              <option value="Science & Tech Explainer" className="bg-[#0B0C14]">
                Science & Tech Explainer
              </option>
              <option value="Contrarian Fact Check" className="bg-[#0B0C14]">
                Contrarian Fact Check
              </option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Crafting...' : 'Generate 10 Titles'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleGenerate()} />}
      {loading && <LoadingCards count={4} label="Crafting 10 Hindi & Hinglish curiosity titles..." />}

      {!loading && result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-white">
              10 Title Options for "{result.topic}"
            </h3>
            <div className="flex items-center gap-2">
              <CopyButton text={allTitlesText} label="Copy All 10" />
              <SaveToLibraryButton
                type="titles"
                title={`10 Titles: ${result.topic}`}
                summary="Hindi & Hinglish curiosity titles"
                content={allTitlesText}
                tags={['Titles', 'Hindi/Hinglish']}
                label="Save Set"
              />
            </div>
          </div>

          <div className="space-y-3">
            {result.titles.map((item) => (
              <div
                key={item.number}
                className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums text-violet-300 font-semibold">
                      #{String(item.number).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-300 font-medium">{item.language}</span>
                  </div>
                  <h4 className="text-base sm:text-lg font-semibold text-white leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    <span className="text-slate-200 font-medium">Curiosity mechanism: </span>
                    {item.curiosityMechanism}
                  </p>
                  <p className="text-xs text-emerald-300/90">
                    <span className="font-medium">Honesty check: </span>
                    {item.accuracyCheck}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <CopyButton text={item.title} label="Copy Title" />
                  <SaveToLibraryButton
                    type="titles"
                    title={item.title}
                    summary={`${item.language} Title · ${result.topic}`}
                    content={`${item.title}\n\nMechanism: ${item.curiosityMechanism}\nAccuracy: ${item.accuracyCheck}`}
                    tags={[item.language, 'Title']}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('script', { topic: item.title, sourceTool: 'titles' })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Script</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('thumbnail', { topic: item.title, sourceTool: 'titles' })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-blue-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Thumbnail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
