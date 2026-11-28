import { useEffect, useState } from 'react';
import { Tags } from 'lucide-react';
import type { CrossToolDraft, SeoGeneratorResponse } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

export function SeoGenerator({ draft }: { draft?: CrossToolDraft | null }) {
  const [topic, setTopic] = useState(draft?.topic || '');
  const [summary, setSummary] = useState(draft?.context || '');
  const [language, setLanguage] = useState('Hindi, Hinglish & English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SeoGeneratorResponse | null>(null);

  useEffect(() => {
    if (draft?.topic) setTopic(draft.topic);
    if (draft?.context) setSummary(draft.context);
  }, [draft]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim()) {
      setError('Enter your video title or topic to generate SEO metadata.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.generateSeo({ topic, summary, language });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate SEO metadata.');
    } finally {
      setLoading(false);
    }
  };

  const fullSeoText = result
    ? [
        `DESCRIPTION:\n${result.description}`,
        `\nHASHTAGS:\n${result.hashtags.join(' ')}`,
        `\nSEARCH KEYWORDS:\n${result.searchKeywords.join(', ')}`,
        `\nYOUTUBE TAGS:\n${result.youtubeTags.join(', ')}`,
      ].join('\n')
    : '';

  return (
    <div className="space-y-6">
      <SectionHeader
        title="SEO Generator"
        description="Generate search-ready YouTube descriptions, relevant hashtags, high-intent keywords, and copy-ready YouTube Studio tags."
      />

      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Video Title or Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. ISRO Aditya L1 Mission Explained in Hindi"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-6 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Key Points / Script Summary (Optional)
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Core facts or questions answered in the video"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="sm:col-span-3 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Search Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Hindi, Hinglish & English" className="bg-[#0B0C14]">
                Hindi, Hinglish & English
              </option>
              <option value="Hindi & Hinglish" className="bg-[#0B0C14]">
                Hindi & Hinglish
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
              <Tags className="w-4 h-4" />
              <span>{loading ? 'Optimizing...' : 'Generate SEO'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleGenerate()} />}
      {loading && <LoadingCards count={4} label="Generating YouTube description, keywords, hashtags, and tags..." />}

      {!loading && result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-white">SEO Package: {result.topic}</h3>
            <div className="flex items-center gap-2">
              <CopyButton text={fullSeoText} label="Copy All SEO" />
              <SaveToLibraryButton
                type="seo"
                title={`SEO Pack: ${result.topic}`}
                summary={`${result.youtubeTags.length} tags · ${result.searchKeywords.length} keywords`}
                content={fullSeoText}
                tags={['SEO', result.topic]}
                label="Save SEO Pack"
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">YouTube Video Description</h4>
              <CopyButton text={result.description} label="Copy Description" />
            </div>
            <pre className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-sans bg-[#050508] p-4 rounded-xl border border-white/[0.06]">
              {result.description}
            </pre>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">
                  Relevant Hashtags ({result.hashtags.length})
                </h4>
                <CopyButton text={result.hashtags.join(' ')} label="Copy Hashtags" />
              </div>
              <p className="text-sm text-blue-300 leading-relaxed font-mono">
                {result.hashtags.join('  ')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">
                  Search Keywords ({result.searchKeywords.length})
                </h4>
                <CopyButton text={result.searchKeywords.join('\n')} label="Copy Keywords" />
              </div>
              <div className="divide-y divide-white/[0.06]">
                {result.searchKeywords.map((kw, i) => (
                  <div key={i} className="py-1.5 flex items-center justify-between gap-2 text-xs text-slate-300">
                    <span>{kw}</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(kw)}
                      className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-white">YouTube Studio Tags</h4>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {result.tagCharacterCount} / 500 chars
                </span>
              </div>
              <CopyButton text={result.youtubeTags.join(', ')} label="Copy Comma-Separated Tags" />
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#050508] p-4 rounded-xl border border-white/[0.06]">
              {result.youtubeTags.join(', ')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
