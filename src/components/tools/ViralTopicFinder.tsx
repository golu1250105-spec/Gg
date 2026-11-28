import { useState } from 'react';
import { ArrowRight, Flame, Search } from 'lucide-react';
import type { CrossToolDraft, ToolId, ViralTopicResponse } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  GroundingSources,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

export function ViralTopicFinder({
  onNavigate,
}: {
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [niche, setNiche] = useState('');
  const [audience, setAudience] = useState('Hindi & Hinglish curiosity viewers');
  const [formatPreference, setFormatPreference] = useState('Mix of Long-form and Shorts');
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ViralTopicResponse | null>(null);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!niche.trim()) {
      setError('Enter a niche or topic seed to discover 20 video ideas.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.viralTopics({ niche, audience, formatPreference });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate 20 topic ideas.');
    } finally {
      setLoading(false);
    }
  };

  const filteredIdeas =
    result?.ideas.filter((idea) => {
      if (!filterText.trim()) return true;
      const q = filterText.toLowerCase();
      return (
        idea.title.toLowerCase().includes(q) ||
        idea.category.toLowerCase().includes(q) ||
        idea.whyAttractsViewers.toLowerCase().includes(q)
      );
    }) ?? [];

  const allIdeasText = result
    ? result.ideas
        .map(
          (i) =>
            `${i.number}. ${i.title} (${i.suggestedFormat} · ${i.evidenceStrength})\nWhy viewers watch: ${i.whyAttractsViewers}\nEvidence: ${i.audienceInterestEvidence}\nHook: ${i.hookConcept}`
        )
        .join('\n\n')
    : '';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Viral Topic Finder"
        description="Generate 20 unique video ideas with honest viewer psychology insights and evidence-based audience interest signals."
      />

      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Channel Niche or Seed Topic</label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Space mysteries, AI tools, human psychology, ancient India tech"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Target Audience</label>
            <input
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. Hindi/Hinglish tech & science lovers"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {['Mix of Long-form and Shorts', 'Long-form Deep Dives', 'YouTube Shorts Only'].map(
              (fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatPreference(fmt)}
                  className={`min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    formatPreference === fmt
                      ? 'bg-violet-600/30 border border-violet-400/50 text-white'
                      : 'bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              )
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Flame className="w-4 h-4" />
            <span>{loading ? 'Generating 20 Ideas...' : 'Find 20 Video Ideas'}</span>
          </button>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleGenerate()} />}
      {loading && (
        <LoadingCards
          count={6}
          label="Checking audience curiosity signals and crafting 20 unique video ideas..."
        />
      )}

      {!loading && result && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-[#0B0C14] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-white">
                <span className="tabular-nums">{result.ideas.length}</span> Ideas for "{result.niche}"
              </p>
              <p className="text-xs text-slate-400">{result.methodologyNote}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <CopyButton text={allIdeasText} label="Copy All 20" />
              <SaveToLibraryButton
                type="idea"
                title={`20 Video Ideas: ${result.niche}`}
                summary={`${result.ideas.length} evidence-backed topics`}
                content={allIdeasText}
                tags={[result.niche, '20 Ideas']}
                label="Save All 20"
              />
            </div>
          </div>

          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter generated ideas..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[#0B0C14] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredIdeas.map((idea) => (
              <article
                key={idea.number}
                className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums text-violet-300 font-semibold">
                      #{String(idea.number).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{idea.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{idea.suggestedFormat}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        idea.evidenceStrength === 'Strong Current Interest'
                          ? 'text-emerald-300 font-medium'
                          : 'text-blue-300 font-medium'
                      }
                    >
                      {idea.evidenceStrength}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-white leading-snug">
                    {idea.title}
                  </h3>

                  <div className="space-y-2 text-xs leading-relaxed">
                    <p className="text-slate-300">
                      <span className="text-slate-100 font-medium">Why viewers watch: </span>
                      {idea.whyAttractsViewers}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-blue-300 font-medium">Interest evidence: </span>
                      {idea.audienceInterestEvidence}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-violet-300 font-medium">Hook concept: </span>
                      {idea.hookConcept}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={`${idea.title}\nHook: ${idea.hookConcept}\nWhy it attracts viewers: ${idea.whyAttractsViewers}`}
                    label="Copy"
                  />
                  <SaveToLibraryButton
                    type="idea"
                    title={idea.title}
                    summary={`${idea.category} · ${idea.suggestedFormat} · ${idea.evidenceStrength}`}
                    content={`Why Viewers Watch: ${idea.whyAttractsViewers}\n\nEvidence: ${idea.audienceInterestEvidence}\n\nHook Concept: ${idea.hookConcept}`}
                    tags={[idea.category, idea.suggestedFormat]}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('titles', { topic: idea.title, sourceTool: 'viral' })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Titles</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('script', { topic: idea.title, sourceTool: 'viral' })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-blue-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Script</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <GroundingSources sources={result.groundingSources} />
        </div>
      )}
    </div>
  );
}
