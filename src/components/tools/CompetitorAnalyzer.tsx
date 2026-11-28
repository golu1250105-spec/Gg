import { useState } from 'react';
import { ArrowRight, ExternalLink, Search, Users } from 'lucide-react';
import type { CompetitorAnalysisResponse, CrossToolDraft, ToolId } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  GroundingSources,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

export function CompetitorAnalyzer({
  onNavigate,
}: {
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [target, setTarget] = useState('');
  const [languageFocus, setLanguageFocus] = useState('Hindi, Hinglish & Global English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompetitorAnalysisResponse | null>(null);

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!target.trim()) {
      setError('Enter a YouTube channel name, video link, or niche keyword to analyze.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.competitorAnalyzer({ target, languageFocus });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze public YouTube competitors.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Competitor Analyzer"
        description="Search public YouTube videos and channels, inspect real upload details, uncover content gaps, and plan original differentiation."
      />

      <form
        onSubmit={handleAnalyze}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Channel name, YouTube URL, or topic (e.g. Dhruv Rathee AI, Gareeb Scientist, Black Hole Hindi)"
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={languageFocus}
              onChange={(e) => setLanguageFocus(e.target.value)}
              aria-label="Language market focus"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Hindi, Hinglish & Global English" className="bg-[#0B0C14]">
                Hindi, Hinglish & English
              </option>
              <option value="Hindi & Hinglish Creators" className="bg-[#0B0C14]">
                Hindi & Hinglish Only
              </option>
              <option value="Global English Science & Tech" className="bg-[#0B0C14]">
                Global English
              </option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>{loading ? 'Analyzing...' : 'Analyze'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleAnalyze()} />}
      {loading && (
        <LoadingCards
          count={4}
          label="Searching public YouTube listings and identifying content gaps..."
        />
      )}

      {!loading && result && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-white">Landscape Overview</h3>
              <SaveToLibraryButton
                type="competitor"
                title={`Competitor Gap Report: ${result.searchTarget}`}
                summary={`${result.videosAnalyzed.length} videos analyzed · ${result.contentGaps.length} gaps found`}
                content={`${result.overview}\n\nDifferentiation Strategy:\n${result.differentiationStrategy}\n\nContent Gaps:\n${result.contentGaps
                  .map((g) => `- ${g.gapTitle}: ${g.originalAngleForSonu}`)
                  .join('\n')}`}
                tags={['Competitor Analysis', result.searchTarget]}
              />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{result.overview}</p>
            {result.differentiationStrategy && (
              <div className="pt-3 border-t border-white/[0.06]">
                <p className="text-xs font-medium text-violet-300 mb-1">
                  Original Differentiation Strategy (Zero Copying)
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {result.differentiationStrategy}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">
              Content Gaps & Original Opportunities ({result.contentGaps.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.contentGaps.map((gap, idx) => (
                <div
                  key={`${gap.gapTitle}-${idx}`}
                  className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-blue-300">
                      <span>Gap #{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>{gap.recommendedFormat}</span>
                    </div>
                    <h4 className="text-base font-semibold text-white">{gap.gapTitle}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      <span className="text-slate-200 font-medium">Why underserved: </span>
                      {gap.whyUnderserved}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <span className="text-violet-300 font-medium">Original angle: </span>
                      {gap.originalAngleForSonu}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-2">
                    <CopyButton
                      text={`${gap.gapTitle}\nOriginal Angle: ${gap.originalAngleForSonu}`}
                      label="Copy Gap"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('script', {
                          topic: `${gap.gapTitle} — ${gap.originalAngleForSonu}`,
                          sourceTool: 'competitor',
                        })
                      }
                      className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Create Original Script</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">
              Public Videos & Channels Found ({result.videosAnalyzed.length})
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {result.videosAnalyzed.map((vid, idx) => (
                <div
                  key={`${vid.title}-${idx}`}
                  className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="text-slate-200 font-medium">{vid.channelName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{vid.uploadDate}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{vid.availableStats}</span>
                      </div>
                      <h4 className="text-base font-semibold text-white">{vid.title}</h4>
                    </div>
                    {vid.url && (
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-blue-300 hover:bg-blue-500/15 whitespace-nowrap shrink-0 self-start"
                      >
                        <span>Open Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-sm text-slate-300">{vid.descriptionSummary}</p>
                  <p className="text-xs text-slate-400">
                    <span className="text-slate-200 font-medium">Observed strength: </span>
                    {vid.strengths}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <GroundingSources sources={result.groundingSources} />
        </div>
      )}
    </div>
  );
}
