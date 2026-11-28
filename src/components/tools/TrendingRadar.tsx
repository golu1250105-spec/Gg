import { useState } from 'react';
import { ArrowRight, ExternalLink, Radar, Search } from 'lucide-react';
import type { CrossToolDraft, ToolId, TrendingRadarResponse } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  GroundingSources,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

const CATEGORIES = ['All Emerging', 'Science', 'Technology', 'Facts', 'Mysteries', 'Educational'];
const REGIONS = ['India & Global', 'India', 'Global'];

export function TrendingRadar({
  onNavigate,
}: {
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [category, setCategory] = useState('All Emerging');
  const [region, setRegion] = useState('India & Global');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrendingRadarResponse | null>(null);

  const handleScan = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await api.trendingRadar({ category, region, query });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan live trends.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Trending Radar"
        description="Search the live web for emerging breakthroughs in science, technology, facts, mysteries, and education with source links and dates."
      />

      <form
        onSubmit={handleScan}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] sm:min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                  : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Optional focus (e.g. ISRO missions, quantum chips, deep ocean mysteries)"
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              aria-label="Target region"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {REGIONS.map((reg) => (
                <option key={reg} value={reg} className="bg-[#0B0C14]">
                  {reg}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radar className="w-4 h-4" />
              <span>{loading ? 'Scanning...' : 'Scan Web'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleScan()} />}
      {loading && <LoadingCards count={4} label="Searching live web sources for emerging topics..." />}

      {!loading && !result && !error && (
        <div className="p-8 sm:p-10 rounded-2xl bg-[#0B0C14] border border-white/[0.08] text-center space-y-3">
          <Radar className="w-8 h-8 text-violet-400 mx-auto" />
          <h3 className="text-lg font-semibold text-white">Ready to Scan Live Trends</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Choose a category or enter a curiosity topic above, then tap Scan Web to discover verified rising stories with real source dates.
          </p>
          <button
            type="button"
            onClick={() => handleScan()}
            className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            Scan Emerging Science & Tech Now
          </button>
        </div>
      )}

      {!loading && result && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <p className="text-sm text-slate-300">{result.querySummary}</p>
            <span className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
              {result.topics.length} topics · {new Date(result.searchedAt).toLocaleTimeString()}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {result.topics.map((item, idx) => (
              <article
                key={`${item.topic}-${idx}`}
                className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] hover:border-violet-500/30 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="text-violet-300 font-medium">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.trendDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.sourceName}</span>
                  </div>

                  <h3 className="text-lg font-semibold text-white leading-snug">{item.topic}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.summary}</p>

                  <div className="pt-2 border-t border-white/[0.06] space-y-2 text-xs">
                    <p className="text-slate-400">
                      <span className="text-slate-200 font-medium">Why gaining popularity: </span>
                      {item.whyGainingPopularity}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-blue-300 font-medium">Creator angle: </span>
                      {item.creatorAngle}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                  {item.sourceUrl && (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/10 border border-blue-400/25 text-blue-300 hover:bg-blue-500/20 whitespace-nowrap shrink-0"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <CopyButton
                    text={`${item.topic}\n${item.summary}\nAngle: ${item.creatorAngle}\nSource: ${item.sourceUrl}`}
                    label="Copy"
                  />
                  <SaveToLibraryButton
                    type="idea"
                    title={item.topic}
                    summary={`${item.category} · ${item.trendDate} · ${item.sourceName}`}
                    content={`${item.summary}\n\nWhy Rising: ${item.whyGainingPopularity}\nCreator Angle: ${item.creatorAngle}\nSource: ${item.sourceUrl}`}
                    tags={[item.category, 'Trending Radar']}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('titles', {
                        topic: item.topic,
                        context: item.creatorAngle,
                        sourceTool: 'radar',
                      })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Titles</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('research', {
                        topic: item.topic,
                        sourceTool: 'radar',
                      })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-blue-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Verify</span>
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
