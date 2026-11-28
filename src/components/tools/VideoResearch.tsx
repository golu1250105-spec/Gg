import { useEffect, useState } from 'react';
import { ArrowRight, BookOpenCheck, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import type { CrossToolDraft, ToolId, VideoResearchResponse } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  GroundingSources,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

export function VideoResearch({
  draft,
  onNavigate,
}: {
  draft?: CrossToolDraft | null;
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [topic, setTopic] = useState(draft?.topic || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VideoResearchResponse | null>(null);

  useEffect(() => {
    if (draft?.topic) setTopic(draft.topic);
  }, [draft]);

  const handleResearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim()) {
      setError('Enter a topic or claim to verify against reliable live web sources.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.researchTopic({ topic });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to research topic.');
    } finally {
      setLoading(false);
    }
  };

  const fullResearchText = result
    ? [
        `VERIFIED RESEARCH BRIEF: ${result.topic}`,
        `\nEXECUTIVE SUMMARY:\n${result.executiveSummary}`,
        `\nFACT CHECKS:\n${result.facts
          .map(
            (f) =>
              `- [${f.verificationStatus}] ${f.claim}\n  ${f.explanation}\n  Source: ${f.sourceTitle} (${f.sourceDate}) — ${f.sourceUrl}`
          )
          .join('\n')}`,
        `\nCAVEATS & MYTHS TO AVOID:\n${result.knowledgeGapsOrCaveats}`,
        `\nSCRIPT-READY POINTS:\n${result.scriptReadyTalkingPoints.map((p) => `- ${p}`).join('\n')}`,
      ].join('\n')
    : '';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Video Research"
        description="Search the live web and fact-check claims using reliable sources, complete with publication dates and direct links."
      />

      <form
        onSubmit={handleResearch}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic or claim to fact-check (e.g. Chandrayaan-3 South Pole discovery facts)"
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpenCheck className="w-4 h-4" />
          <span>{loading ? 'Verifying...' : 'Verify & Research'}</span>
        </button>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleResearch()} />}
      {loading && <LoadingCards count={4} label="Searching reliable sources and checking dates..." />}

      {!loading && result && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-white">{result.topic}</h3>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <CopyButton text={fullResearchText} label="Copy Brief" />
                <SaveToLibraryButton
                  type="research"
                  title={`Research: ${result.topic}`}
                  summary={`${result.facts.length} verified claims · ${result.groundingSources.length} web sources`}
                  content={fullResearchText}
                  tags={['Fact-Checked', 'Research']}
                  label="Save Research"
                />
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('script', {
                      topic: `${result.topic} — ${result.scriptReadyTalkingPoints.slice(0, 2).join('; ')}`,
                      sourceTool: 'research',
                    })
                  }
                  className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Turn Into Script</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{result.executiveSummary}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">
              Source-Verified Facts ({result.facts.length})
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {result.facts.map((fact, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          fact.verificationStatus === 'Verified'
                            ? 'text-emerald-300'
                            : fact.verificationStatus === 'Context Needed'
                              ? 'text-amber-300'
                              : 'text-rose-300'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {fact.verificationStatus}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="text-slate-400 font-mono tabular-nums">
                        {fact.sourceDate}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="text-slate-300">{fact.sourceTitle}</span>
                    </div>
                    {fact.sourceUrl && (
                      <a
                        href={fact.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-300 hover:text-blue-200 whitespace-nowrap"
                      >
                        <span>View Source</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <h4 className="text-sm sm:text-base font-semibold text-white">{fact.claim}</h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {fact.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-2.5">
              <h4 className="text-sm font-semibold text-amber-300">
                Knowledge Gaps & Myths to Avoid
              </h4>
              <p className="text-sm text-slate-300 leading-relaxed">
                {result.knowledgeGapsOrCaveats}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">Script-Ready Talking Points</h4>
                <CopyButton
                  text={result.scriptReadyTalkingPoints.map((p) => `- ${p}`).join('\n')}
                  label="Copy Points"
                />
              </div>
              <ul className="space-y-1.5 text-sm text-slate-300 list-disc pl-4">
                {result.scriptReadyTalkingPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>
          </div>

          <GroundingSources sources={result.groundingSources} />
        </div>
      )}
    </div>
  );
}
