export type ToolId =
  | 'radar'
  | 'viral'
  | 'competitor'
  | 'titles'
  | 'script'
  | 'seo'
  | 'thumbnail'
  | 'planner'
  | 'research'
  | 'library';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface TrendingTopic {
  topic: string;
  category: string;
  summary: string;
  whyGainingPopularity: string;
  trendDate: string;
  sourceName: string;
  sourceUrl: string;
  creatorAngle: string;
}

export interface TrendingRadarResponse {
  querySummary: string;
  searchedAt: string;
  topics: TrendingTopic[];
  groundingSources: GroundingSource[];
}

export interface ViralTopicIdea {
  number: number;
  title: string;
  category: string;
  whyAttractsViewers: string;
  audienceInterestEvidence: string;
  evidenceStrength: 'Strong Current Interest' | 'Moderate Emerging Interest' | 'Niche Steady Interest';
  suggestedFormat: 'Long-form' | 'Shorts' | 'Both';
  hookConcept: string;
}

export interface ViralTopicResponse {
  niche: string;
  generatedAt: string;
  methodologyNote: string;
  ideas: ViralTopicIdea[];
  groundingSources: GroundingSource[];
}

export interface CompetitorVideoItem {
  title: string;
  channelName: string;
  uploadDate: string;
  availableStats: string;
  descriptionSummary: string;
  url: string;
  strengths: string;
}

export interface ContentGapItem {
  gapTitle: string;
  whyUnderserved: string;
  originalAngleForSonu: string;
  recommendedFormat: string;
}

export interface CompetitorAnalysisResponse {
  searchTarget: string;
  analyzedAt: string;
  overview: string;
  videosAnalyzed: CompetitorVideoItem[];
  contentGaps: ContentGapItem[];
  differentiationStrategy: string;
  groundingSources: GroundingSource[];
}

export interface GeneratedTitle {
  number: number;
  language: 'Hindi' | 'Hinglish';
  title: string;
  curiosityMechanism: string;
  accuracyCheck: string;
}

export interface TitleGeneratorResponse {
  topic: string;
  titles: GeneratedTitle[];
}

export interface ScriptSection {
  timestamp: string;
  sectionName: string;
  narration: string;
  visualCue: string;
  pacingNote: string;
}

export interface ScriptGeneratorResponse {
  topic: string;
  duration: '30-second' | '60-second' | '3-minute' | '5-minute';
  style: string;
  language: string;
  estimatedWordCount: number;
  openingHook: string;
  sections: ScriptSection[];
  closingCta: string;
  retentionTips: string[];
}

export interface SeoGeneratorResponse {
  topic: string;
  description: string;
  hashtags: string[];
  searchKeywords: string[];
  youtubeTags: string[];
  tagCharacterCount: number;
}

export interface ThumbnailConcept {
  conceptNumber: number;
  conceptName: string;
  emotionalTrigger: string;
  thumbnailText: string;
  textPlacement: 'left' | 'right' | 'top' | 'center';
  focalSubjectPosition: 'left' | 'right' | 'center';
  colorPalette: string[];
  visualLayoutSuggestion: string;
  aiImagePrompt: string;
}

export interface ThumbnailStudioResponse {
  topic: string;
  concepts: ThumbnailConcept[];
}

export interface CalendarDayItem {
  dayNumber: number;
  dayLabel: string;
  format: 'Shorts' | 'Long-form';
  category: string;
  topic: string;
  workingTitle: string;
  hookIdea: string;
  productionTip: string;
}

export interface ContentPlannerResponse {
  niche: string;
  timeframe: '7-day' | '30-day';
  strategySummary: string;
  days: CalendarDayItem[];
}

export interface VerifiedFactItem {
  claim: string;
  verificationStatus: 'Verified' | 'Context Needed' | 'Unverified / Disputed';
  explanation: string;
  sourceTitle: string;
  sourceDate: string;
  sourceUrl: string;
}

export interface VideoResearchResponse {
  topic: string;
  researchedAt: string;
  executiveSummary: string;
  facts: VerifiedFactItem[];
  knowledgeGapsOrCaveats: string;
  scriptReadyTalkingPoints: string[];
  groundingSources: GroundingSource[];
}

export type LibraryItemType =
  | 'script'
  | 'titles'
  | 'idea'
  | 'research'
  | 'seo'
  | 'thumbnail'
  | 'plan'
  | 'competitor';

export interface LibraryItem {
  id: string;
  type: LibraryItemType;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface CrossToolDraft {
  topic?: string;
  title?: string;
  context?: string;
  sourceTool?: ToolId;
}
