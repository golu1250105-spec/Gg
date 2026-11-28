import type {
  CompetitorAnalysisResponse,
  ContentPlannerResponse,
  LibraryItem,
  LibraryItemType,
  ScriptGeneratorResponse,
  SeoGeneratorResponse,
  ThumbnailStudioResponse,
  TitleGeneratorResponse,
  TrendingRadarResponse,
  VideoResearchResponse,
  ViralTopicResponse,
} from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  trendingRadar: (payload: { category: string; region: string; query: string }) =>
    postJson<TrendingRadarResponse>('/api/ai/trending-radar', payload),

  viralTopics: (payload: { niche: string; audience: string; formatPreference: string }) =>
    postJson<ViralTopicResponse>('/api/ai/viral-topics', payload),

  competitorAnalyzer: (payload: { target: string; languageFocus: string }) =>
    postJson<CompetitorAnalysisResponse>('/api/ai/competitor-analyzer', payload),

  generateTitles: (payload: { topic: string; languageMix: string; tone: string }) =>
    postJson<TitleGeneratorResponse>('/api/ai/titles', payload),

  generateScript: (payload: {
    topic: string;
    duration: '30-second' | '60-second' | '3-minute' | '5-minute';
    style: string;
    language: string;
  }) => postJson<ScriptGeneratorResponse>('/api/ai/script', payload),

  generateSeo: (payload: { topic: string; summary: string; language: string }) =>
    postJson<SeoGeneratorResponse>('/api/ai/seo', payload),

  generateThumbnails: (payload: { topic: string; style: string }) =>
    postJson<ThumbnailStudioResponse>('/api/ai/thumbnails', payload),

  generatePlan: (payload: { niche: string; timeframe: '7-day' | '30-day'; cadence: string }) =>
    postJson<ContentPlannerResponse>('/api/ai/planner', payload),

  researchTopic: (payload: { topic: string }) =>
    postJson<VideoResearchResponse>('/api/ai/research', payload),

  listLibrary: async (q?: string, type?: string): Promise<LibraryItem[]> => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (type && type !== 'all') params.set('type', type);
    const qs = params.toString();
    const res = await fetch(`/api/library${qs ? `?${qs}` : ''}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || 'Failed to load library.');
    }
    return (data as { items: LibraryItem[] }).items;
  },

  saveToLibrary: async (payload: {
    type: LibraryItemType;
    title: string;
    summary: string;
    content: string;
    tags?: string[];
  }): Promise<LibraryItem> => {
    const data = await postJson<{ item: LibraryItem }>('/api/library', payload);
    return data.item;
  },

  deleteFromLibrary: async (id: string): Promise<void> => {
    const res = await fetch(`/api/library/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error((data as { error?: string }).error || 'Failed to delete item.');
    }
  },
};
