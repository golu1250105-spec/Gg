import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { CrossToolDraft, ThumbnailConcept, ThumbnailStudioResponse } from '../../types';
import { api } from '../../lib/api';
import {
  CopyButton,
  ErrorBanner,
  LoadingCards,
  SaveToLibraryButton,
  SectionHeader,
} from '../ui/Common';

function ThumbnailWireframePreview({ concept }: { concept: ThumbnailConcept }) {
  const c1 = concept.colorPalette?.[0] || '#090912';
  const c2 = concept.colorPalette?.[1] || '#7C3AED';
  const c3 = concept.colorPalette?.[2] || '#FACC15';

  const textPosClass =
    concept.textPlacement === 'left'
      ? 'left-4 top-1/2 -translate-y-1/2 text-left max-w-[48%]'
      : concept.textPlacement === 'right'
        ? 'right-4 top-1/2 -translate-y-1/2 text-right max-w-[48%]'
        : concept.textPlacement === 'top'
          ? 'top-3 left-1/2 -translate-x-1/2 text-center w-[86%]'
          : 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-[80%]';

  const subjectPosClass =
    concept.focalSubjectPosition === 'left'
      ? 'left-5 bottom-3'
      : concept.focalSubjectPosition === 'right'
        ? 'right-5 bottom-3'
        : 'left-1/2 -translate-x-1/2 bottom-3';

  return (
    <div
      className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 select-none"
      style={{
        background: `radial-gradient(circle at 70% 35%, ${c2}55 0%, ${c1} 72%)`,
      }}
    >
      {/* Subtle rule-of-thirds composition guide */}
      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-15">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="border border-white/25" />
        ))}
      </div>

      {/* Focal subject zone silhouette */}
      <div
        className={`absolute ${subjectPosClass} w-24 sm:w-28 h-24 sm:h-28 rounded-2xl border border-dashed flex items-center justify-center text-[10px] font-mono uppercase tracking-wider px-2 text-center`}
        style={{
          borderColor: `${c2}aa`,
          backgroundColor: `${c2}22`,
          color: '#e2e8f0',
        }}
      >
        Focal Subject
      </div>

      {/* High-contrast thumbnail text preview */}
      <div className={`absolute ${textPosClass} z-10`}>
        <p
          className="font-display font-extrabold text-lg sm:text-xl leading-tight tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]"
          style={{ color: c3 }}
        >
          {concept.thumbnailText}
        </p>
      </div>

      {/* YouTube duration timestamp simulation */}
      <span className="absolute right-2 bottom-2 px-1.5 py-0.5 rounded bg-black/85 text-[10px] font-mono tabular-nums text-white">
        16:9
      </span>
    </div>
  );
}

export function ThumbnailStudio({ draft }: { draft?: CrossToolDraft | null }) {
  const [topic, setTopic] = useState(draft?.topic || '');
  const [style, setStyle] = useState('Futuristic Science & Mystery Documentary');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ThumbnailStudioResponse | null>(null);

  useEffect(() => {
    if (draft?.topic) setTopic(draft.topic);
  }, [draft]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim()) {
      setError('Enter a video topic or title to design thumbnail concepts.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.generateThumbnails({ topic, style });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate thumbnail concepts.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Thumbnail Studio"
        description="Build click-worthy 16:9 thumbnail concepts with punchy overlay text, layout composition previews, and copy-ready AI image prompts."
      />

      <form
        onSubmit={handleGenerate}
        className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-6 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Video Title or Concept</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Why Time Runs Slower Near a Black Hole"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="sm:col-span-4 space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Visual Direction</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="Futuristic Science & Mystery Documentary" className="bg-[#0B0C14]">
                Futuristic Science & Mystery
              </option>
              <option value="High-Contrast Tech Breakdown" className="bg-[#0B0C14]">
                High-Contrast Tech Breakdown
              </option>
              <option value="Human Curiosity & Reaction" className="bg-[#0B0C14]">
                Human Curiosity & Reaction
              </option>
              <option value="Minimalist Editorial Contrast" className="bg-[#0B0C14]">
                Minimalist Editorial Contrast
              </option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-50 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{loading ? 'Designing...' : 'Design'}</span>
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} onRetry={() => handleGenerate()} />}
      {loading && <LoadingCards count={4} label="Designing 4 thumbnail layouts, text hooks, and AI image prompts..." />}

      {!loading && result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {result.concepts.map((concept) => {
            const fullConceptText = `Concept ${concept.conceptNumber}: ${concept.conceptName}\nThumbnail Text: ${concept.thumbnailText}\nTrigger: ${concept.emotionalTrigger}\nVisual Layout: ${concept.visualLayoutSuggestion}\nAI Image Prompt: ${concept.aiImagePrompt}`;
            return (
              <article
                key={concept.conceptNumber}
                className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs text-violet-300 font-medium">
                        Concept #{concept.conceptNumber} · {concept.emotionalTrigger}
                      </p>
                      <h3 className="text-base font-semibold text-white">{concept.conceptName}</h3>
                    </div>
                    <div className="flex items-center gap-1.5" aria-label="Color palette swatches">
                      {concept.colorPalette.map((hex, i) => (
                        <span
                          key={i}
                          title={hex}
                          className="w-4 h-4 rounded-full border border-white/20"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <ThumbnailWireframePreview concept={concept} />

                  <div className="space-y-2.5 text-xs leading-relaxed">
                    <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#050508] border border-white/[0.06]">
                      <div>
                        <span className="text-slate-400 block">Thumbnail Overlay Text</span>
                        <span className="text-sm font-bold text-amber-300">
                          {concept.thumbnailText}
                        </span>
                      </div>
                      <CopyButton text={concept.thumbnailText} label="Copy Text" />
                    </div>

                    <p className="text-slate-300">
                      <span className="text-white font-medium">Visual layout suggestion: </span>
                      {concept.visualLayoutSuggestion}
                    </p>

                    <div className="p-3 rounded-xl bg-[#050508] border border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400 font-medium">AI Image Prompt</span>
                        <CopyButton text={concept.aiImagePrompt} label="Copy Prompt" />
                      </div>
                      <p className="text-slate-300 font-mono text-[11px] leading-relaxed">
                        {concept.aiImagePrompt}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap gap-2">
                  <CopyButton text={fullConceptText} label="Copy Concept" />
                  <SaveToLibraryButton
                    type="thumbnail"
                    title={`${concept.conceptName} — ${result.topic}`}
                    summary={`Overlay: "${concept.thumbnailText}" · ${concept.emotionalTrigger}`}
                    content={fullConceptText}
                    tags={['Thumbnail', concept.emotionalTrigger]}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
