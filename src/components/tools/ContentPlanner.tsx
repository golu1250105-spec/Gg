import { useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import type { ContentPlannerResponse, CrossToolDraft, ToolId } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

export function ContentPlanner({
  onNavigate,
}: {
  onNavigate: (tool: ToolId, draft?: CrossToolDraft) => void;
}) {
  const [niche, setNiche] = useState('');
  const [timeframe, setTimeframe] = useState<'7-day' | '30-day'>('7-day');
  const [cadence, setCadence] = useState('Balanced Shorts & Long-form');
  const [formatFilter, setFormatFilter] = useState<'All' | 'Shorts' | 'Long-form'>('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ContentPlannerResponse | null>(null);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!niche.trim()) {
      setError('Enter your channel niche to generate a 7-day or 30-day content calendar.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.generatePlan({ niche, timeframe, cadence });
      setResult(data);
      setFormatFilter('All');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate content calendar.');
    } finally {
      setLoading(false);
    }
  };

  const visibleDays =
    result?.days.filter((d) => (formatFilter === 'All' ? true : d.format === formatFilter)) ?? [];

  const fullCalendarText = result
    ? `${result.timeframe.toUpperCase()} CONTENT CALENDAR — ${result.niche}\n${result.strategySummary}\n\n` +
      result.days
        .map(
          (d) =>
            `${d.dayLabel} [${d.format} · ${d.category}]\nTopic: ${d.topic}\nTitle: ${d.workingTitle}\nHook: ${d.hookIdea}\nTip: ${d.productionTip}`
        )
        .join('\n\n')
    : '';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Content Planner"
        description="Build a structured 7-day or 30-day YouTube publishing calendar balancing Shorts velocity and Long-form depth."
      />

      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Channel Niche</label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Science, Space & Tech Mysteries in Hinglish"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>

          <div className="sm:col-span-3 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Calendar Duration</label>
            <div className="grid grid-cols-2 gap-2">
              {(['7-day', '30-day'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    timeframe === tf
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                      : 'bg-[#050508] border border-white/10 text-slate-300 hover:text-white'
                  }`}
                >
                  {tf === '7-day' ? '7 Days' : '30 Days'}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Mix</label>
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Balanced Shorts & Long-form" className="bg-[#0B0C14]">
                Balanced Mix
              </option>
              <option value="Daily YouTube Shorts + 2 Long-form/week" className="bg-[#0B0C14]">
                Shorts-Heavy
              </option>
              <option value="Deep-Dive Long-form Focus" className="bg-[#0B0C14]">
                Long-form Focus
              </option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>{loading ? 'Planning...' : 'Build Plan'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleGenerate()} />}
      {loading && <LoadingCards count={4} label={`Generating your ${timeframe} publishing roadmap...`} />}

      {!loading && result && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">
                {result.timeframe === '7-day' ? '7-Day' : '30-Day'} Plan for "{result.niche}"
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">{result.strategySummary}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <CopyButton text={fullCalendarText} label="Copy Full Calendar" />
              <SaveToLibraryButton
                type="plan"
                title={`${result.timeframe} Calendar: ${result.niche}`}
                summary={`${result.days.length} scheduled creator days`}
                content={fullCalendarText}
                tags={[result.timeframe, 'Content Calendar']}
                label="Save Calendar"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Long-form', 'Shorts'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  formatFilter === fmt
                    ? 'bg-violet-600/30 border border-violet-400/50 text-white'
                    : 'bg-[#0B0C14] border border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleDays.map((day) => (
              <article
                key={day.dayNumber}
                className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums text-violet-300 font-semibold">
                      {day.dayLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-blue-300 font-medium">{day.format}</span>
                    <span aria-hidden="true">·</span>
                    <span>{day.category}</span>
                  </div>

                  <h4 className="text-base font-semibold text-white leading-snug">
                    {day.workingTitle}
                  </h4>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    <span className="text-slate-100 font-medium">Topic: </span>
                    {day.topic}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <span className="text-violet-300 font-medium">Hook: </span>
                    {day.hookIdea}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    <span className="text-slate-200 font-medium">Tip: </span>
                    {day.productionTip}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-2">
                  <CopyButton
                    text={`${day.dayLabel} (${day.format})\nTitle: ${day.workingTitle}\nTopic: ${day.topic}\nHook: ${day.hookIdea}`}
                    label="Copy Day"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('script', {
                        topic: day.workingTitle,
                        context: day.hookIdea,
                        sourceTool: 'planner',
                      })
                    }
                    className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Write Script</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
