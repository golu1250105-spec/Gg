import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CompetitorAnalysisResponse,
  ContentPlannerResponse,
  GroundingSource,
  ScriptGeneratorResponse,
  SeoGeneratorResponse,
  ThumbnailStudioResponse,
  TitleGeneratorResponse,
  TrendingRadarResponse,
  VideoResearchResponse,
  ViralTopicResponse,
} from '../src/types.ts';

const MODEL = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable AI features.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGroundingSources(response: unknown): GroundingSource[] {
  const res = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = res.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: GroundingSource[] = [];
  for (const chunk of chunks) {
    const uri = chunk.web?.uri?.trim();
    const title = chunk.web?.title?.trim() || uri || 'Web Source';
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      sources.push({ title, uri });
    }
  }
  return sources;
}

function parseJsonSafe<T>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  // Remove markdown code fences if present
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Try extracting the outermost JSON object
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: msg };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key permission denied or invalid. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'API rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: msg || 'Failed to generate AI response.' };
}

export async function runTrendingRadar(params: {
  category: string;
  region: string;
  query: string;
}): Promise<TrendingRadarResponse> {
  const ai = getAiClient();
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Today's date is ${today}.
Perform a live web search to discover emerging and currently trending topics for a YouTube creator ("SONU CREATOR AI") focusing on:
- Category: ${params.category || 'Science, Technology, Facts, Mysteries, Educational'}
- Audience Region: ${params.region || 'India & Global'}
- Custom Focus: ${params.query || 'latest breakthroughs, viral curiosity topics, emerging tech, space, science discoveries, mysteries, and educational trends'}

Requirements:
1. Only include real topics backed by live search results you find right now. Do NOT fabricate dates, stats, or URLs.
2. Provide 8 to 10 distinct emerging topics gaining popularity right now.
3. For each topic include: topic title, category, concise factual summary, why it is gaining popularity right now, the actual publication/trend date from the source, source name, exact source URL, and a practical YouTube video angle for a Hindi/Hinglish/English creator.

Return ONLY valid JSON matching this exact structure (no extra prose, no markdown fences):
{
  "querySummary": "Brief 1-sentence summary of what is trending right now",
  "topics": [
    {
      "topic": "Topic headline",
      "category": "Science | Technology | Facts | Mysteries | Educational",
      "summary": "2-sentence factual summary",
      "whyGainingPopularity": "Evidence-based reason it is rising now",
      "trendDate": "YYYY-MM-DD or Month YYYY from source",
      "sourceName": "Publisher name",
      "sourceUrl": "https://...",
      "creatorAngle": "Specific YouTube hook/angle for this topic"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      systemInstruction:
        'You are a real-time trend researcher for a YouTube creator. Always ground every topic in live Google Search results. Never invent URLs or dates. Output strict valid JSON only.',
    },
  });

  const groundingSources = extractGroundingSources(response);
  let parsed = parseJsonSafe<Omit<TrendingRadarResponse, 'searchedAt' | 'groundingSources'>>(
    response.text
  );

  if (!parsed && response.text) {
    const repair = await ai.models.generateContent({
      model: MODEL,
      contents: `Convert the following search-grounded trend report into valid JSON matching the schema. Preserve all facts, dates, and URLs accurately without inventing anything:\n\n${response.text}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            querySummary: { type: Type.STRING },
            topics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  category: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  whyGainingPopularity: { type: Type.STRING },
                  trendDate: { type: Type.STRING },
                  sourceName: { type: Type.STRING },
                  sourceUrl: { type: Type.STRING },
                  creatorAngle: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });
    parsed = parseJsonSafe(repair.text);
  }

  if (!parsed || !Array.isArray(parsed.topics)) {
    throw new Error('Could not structure live trend results. Please refine your query and retry.');
  }

  return {
    querySummary: parsed.querySummary || 'Latest emerging topics from live web search.',
    searchedAt: new Date().toISOString(),
    topics: parsed.topics,
    groundingSources,
  };
}

export async function runViralTopicFinder(params: {
  niche: string;
  audience: string;
  formatPreference: string;
}): Promise<ViralTopicResponse> {
  const ai = getAiClient();
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Today's date is ${today}.
Use live web search to check current public curiosity, news, and search interest around this YouTube niche:
- Niche / Seed Topic: ${params.niche}
- Target Audience: ${params.audience || 'Curious Indian & global YouTube viewers (Hindi/Hinglish/English)'}
- Format Focus: ${params.formatPreference || 'Mix of Long-form and Shorts'}

Generate EXACTLY 20 unique, high-potential YouTube video ideas.
CRITICAL HONESTY RULE:
- Do NOT make unsupported viral predictions, fake view projections, or arbitrary numeric scores (no "95% viral chance" or "1M views guaranteed").
- Instead, ground each idea's "audienceInterestEvidence" in observable evidence (recent news, recurring public questions, search patterns, cultural timing, or established educational curiosity triggers).
- Set "evidenceStrength" honestly to one of: "Strong Current Interest", "Moderate Emerging Interest", or "Niche Steady Interest".

Return ONLY valid JSON matching this structure:
{
  "methodologyNote": "Brief note explaining the evidence signals observed from current search interest",
  "ideas": [
    {
      "number": 1,
      "title": "Clear video concept title",
      "category": "Science | Tech | Mystery | Facts | Educational",
      "whyAttractsViewers": "Psychological/curiosity driver explaining why viewers click and watch",
      "audienceInterestEvidence": "Concrete observable evidence for audience interest",
      "evidenceStrength": "Strong Current Interest",
      "suggestedFormat": "Long-form | Shorts | Both",
      "hookConcept": "1-sentence opening hook concept"
    }
  ]
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      systemInstruction:
        'You are an honest, evidence-based YouTube strategist. Generate exactly 20 distinct video ideas grounded in real audience curiosity and live search signals. Never fabricate fake viral predictions or fake percentages. Output strict valid JSON only.',
    },
  });

  const groundingSources = extractGroundingSources(response);
  let parsed = parseJsonSafe<Omit<ViralTopicResponse, 'niche' | 'generatedAt' | 'groundingSources'>>(
    response.text
  );

  if (!parsed && response.text) {
    const repair = await ai.models.generateContent({
      model: MODEL,
      contents: `Format the following 20 video ideas into strict JSON matching the schema without dropping any ideas:\n\n${response.text}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            methodologyNote: { type: Type.STRING },
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  category: { type: Type.STRING },
                  whyAttractsViewers: { type: Type.STRING },
                  audienceInterestEvidence: { type: Type.STRING },
                  evidenceStrength: { type: Type.STRING },
                  suggestedFormat: { type: Type.STRING },
                  hookConcept: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });
    parsed = parseJsonSafe(repair.text);
  }

  if (!parsed || !Array.isArray(parsed.ideas)) {
    throw new Error('Unable to parse 20 topic ideas. Please try again.');
  }

  return {
    niche: params.niche,
    generatedAt: new Date().toISOString(),
    methodologyNote:
      parsed.methodologyNote || 'Topics evaluated using live search interest signals and viewer curiosity drivers.',
    ideas: parsed.ideas.map((idea, idx) => ({
      ...idea,
      number: idea.number || idx + 1,
    })),
    groundingSources,
  };
}

export async function runCompetitorAnalyzer(params: {
  target: string;
  languageFocus: string;
}): Promise<CompetitorAnalysisResponse> {
  const ai = getAiClient();
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Today's date is ${today}.
Search the public web (especially youtube.com) for public YouTube videos and channels related to:
"${params.target}"
Language/Market focus: ${params.languageFocus || 'Hindi, Hinglish & Global English'}

Instructions:
1. Analyze ONLY public YouTube videos and channels actually found in live web search results.
2. For each video/channel found, list its real title, channel name, upload date (if publicly shown in search; otherwise write "Not shown in public snippet"), available statistics (ONLY if publicly visible in search results; otherwise explicitly write "Public view count unavailable in search snippet" — NEVER guess or invent view counts or subscriber counts!), description summary, URL, and structural strengths.
3. Identify clear CONTENT GAPS (topics, depth, visual explanations, Hindi/Hinglish clarity, or follow-up questions competitors missed).
4. Recommend an original differentiation strategy that NEVER copies or clones other creators.

Return ONLY valid JSON:
{
  "overview": "Concise competitive landscape summary",
  "videosAnalyzed": [
    {
      "title": "Video or channel title",
      "channelName": "Channel name",
      "uploadDate": "Date found or 'Not shown in snippet'",
      "availableStats": "Real stats from search snippet or 'Stats not shown in search snippet'",
      "descriptionSummary": "What the video covers",
      "url": "https://www.youtube.com/...",
      "strengths": "Why the framing works"
    }
  ],
  "contentGaps": [
    {
      "gapTitle": "Unanswered viewer need or missed angle",
      "whyUnderserved": "Why existing videos miss or rush this",
      "originalAngleForSonu": "Original approach without copying anyone",
      "recommendedFormat": "Long-form | Shorts"
    }
  ],
  "differentiationStrategy": "Actionable advice on standing out authentically"
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      systemInstruction:
        'You are an ethical YouTube competitive researcher. Only report real public videos, channels, dates, and stats found in Google Search. Never invent view counts or URLs, and never encourage copying creators. Output strict valid JSON.',
    },
  });

  const groundingSources = extractGroundingSources(response);
  let parsed = parseJsonSafe<
    Omit<CompetitorAnalysisResponse, 'searchTarget' | 'analyzedAt' | 'groundingSources'>
  >(response.text);

  if (!parsed && response.text) {
    const repair = await ai.models.generateContent({
      model: MODEL,
      contents: `Convert this competitor analysis into strict JSON without inventing any stats or URLs:\n\n${response.text}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING },
            videosAnalyzed: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  channelName: { type: Type.STRING },
                  uploadDate: { type: Type.STRING },
                  availableStats: { type: Type.STRING },
                  descriptionSummary: { type: Type.STRING },
                  url: { type: Type.STRING },
                  strengths: { type: Type.STRING },
                },
              },
            },
            contentGaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  gapTitle: { type: Type.STRING },
                  whyUnderserved: { type: Type.STRING },
                  originalAngleForSonu: { type: Type.STRING },
                  recommendedFormat: { type: Type.STRING },
                },
              },
            },
            differentiationStrategy: { type: Type.STRING },
          },
        },
      },
    });
    parsed = parseJsonSafe(repair.text);
  }

  if (!parsed || !Array.isArray(parsed.videosAnalyzed)) {
    throw new Error('Could not parse competitor analysis results. Try a broader channel name or topic keyword.');
  }

  return {
    searchTarget: params.target,
    analyzedAt: new Date().toISOString(),
    overview: parsed.overview || 'Public competitor analysis completed.',
    videosAnalyzed: parsed.videosAnalyzed,
    contentGaps: parsed.contentGaps || [],
    differentiationStrategy: parsed.differentiationStrategy || '',
    groundingSources,
  };
}

export async function runTitleGenerator(params: {
  topic: string;
  languageMix: string;
  tone: string;
}): Promise<TitleGeneratorResponse> {
  const ai = getAiClient();

  const prompt = `Generate EXACTLY 10 engaging YouTube titles for this topic:
Topic: "${params.topic}"
Language Preference: ${params.languageMix || 'Mix of Hindi (Devanagari) and Hinglish (Roman Hindi+English)'}
Tone: ${params.tone || 'Curiosity-Driven & Educational'}

Rules:
1. Create strong curiosity gaps that make viewers want to click, WITHOUT misleading viewers, lying, or fabricating fake drama.
2. Make the titles natural, punchy, and tailored for modern Indian YouTube audiences (Hindi & Hinglish).
3. For each title, specify whether it is "Hindi" or "Hinglish", explain the curiosity mechanism, and add an "accuracyCheck" confirming how the video delivers honestly on the title promise.`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          titles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                number: { type: Type.INTEGER },
                language: { type: Type.STRING },
                title: { type: Type.STRING },
                curiosityMechanism: { type: Type.STRING },
                accuracyCheck: { type: Type.STRING },
              },
              required: ['number', 'language', 'title', 'curiosityMechanism', 'accuracyCheck'],
            },
          },
        },
        required: ['topic', 'titles'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      systemInstruction:
        'You are an expert Hindi & Hinglish YouTube title copywriter. Craft high-CTR, honest, curiosity-driven titles without misleading clickbait.',
    },
  });

  const parsed = parseJsonSafe<TitleGeneratorResponse>(response.text);
  if (!parsed || !Array.isArray(parsed.titles)) {
    throw new Error('Failed to generate titles.');
  }
  return {
    topic: params.topic,
    titles: parsed.titles.map((t, idx) => ({
      ...t,
      number: t.number || idx + 1,
      language: t.language === 'Hindi' ? 'Hindi' : 'Hinglish',
    })),
  };
}

export async function runScriptGenerator(params: {
  topic: string;
  duration: '30-second' | '60-second' | '3-minute' | '5-minute';
  style: string;
  language: string;
}): Promise<ScriptGeneratorResponse> {
  const ai = getAiClient();

  const wordTargets: Record<string, string> = {
    '30-second': '70 to 85 words (fast-paced YouTube Short)',
    '60-second': '135 to 165 words (punchy YouTube Short)',
    '3-minute': '420 to 500 words (structured mid-form YouTube video)',
    '5-minute': '700 to 850 words (immersive deep-dive YouTube video)',
  };

  const prompt = `Write a complete, production-ready YouTube video script for:
Topic / Title: "${params.topic}"
Target Duration: ${params.duration} (${wordTargets[params.duration] || '450 words'})
Writing Style: ${params.style || 'Engaging, Suspenseful & Educational with smart humor'}
Spoken Language: ${params.language || 'Hinglish (natural conversational Hindi in Roman script mixed with clear English terms)'}

Requirements:
1. Start with a high-retention Opening Hook (first 3-5 seconds) that immediately pulls the viewer into the core mystery, fact, or stakes.
2. Break the script into timed sections with exact spoken narration, visual/B-roll cues, and pacing/delivery notes.
3. Keep the tone natural, conversational, witty, suspenseful where fitting, and deeply informative.
4. End with an organic, memorable closing + natural CTA (no robotic begging).
5. Include 3 practical retention/editing tips tailored to this exact script.`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          duration: { type: Type.STRING },
          style: { type: Type.STRING },
          language: { type: Type.STRING },
          estimatedWordCount: { type: Type.INTEGER },
          openingHook: { type: Type.STRING },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timestamp: { type: Type.STRING },
                sectionName: { type: Type.STRING },
                narration: { type: Type.STRING },
                visualCue: { type: Type.STRING },
                pacingNote: { type: Type.STRING },
              },
              required: ['timestamp', 'sectionName', 'narration', 'visualCue', 'pacingNote'],
            },
          },
          closingCta: { type: Type.STRING },
          retentionTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'topic',
          'duration',
          'style',
          'language',
          'estimatedWordCount',
          'openingHook',
          'sections',
          'closingCta',
          'retentionTips',
        ],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      systemInstruction:
        'You are a master YouTube scriptwriter for educational, science, mystery, and tech storytelling channels. Write spoken-word scripts that sound human, vivid, and engaging.',
    },
  });

  const parsed = parseJsonSafe<ScriptGeneratorResponse>(response.text);
  if (!parsed || !Array.isArray(parsed.sections)) {
    throw new Error('Failed to generate script.');
  }
  return {
    ...parsed,
    duration: params.duration,
  };
}

export async function runSeoGenerator(params: {
  topic: string;
  summary: string;
  language: string;
}): Promise<SeoGeneratorResponse> {
  const ai = getAiClient();

  const prompt = `Create a complete YouTube SEO package for:
Video Title / Topic: "${params.topic}"
Extra Context / Script Summary: "${params.summary || 'Educational / Science / Tech curiosity video'}"
Primary Audience Language: ${params.language || 'Hindi & Hinglish + English search terms'}

Include:
1. A well-structured, authentic YouTube Description (strong first 2 lines for search/preview, concise video overview, placeholder chapter timestamps, and clean resource/credit lines).
2. 8 to 12 relevant Hashtags (starting with #).
3. 12 to 15 high-intent Search Keywords (phrases viewers actually type into YouTube Search).
4. 15 to 20 YouTube Studio Tags (keeping total comma-separated length <= 480 characters).`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          description: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          searchKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          youtubeTags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['topic', 'description', 'hashtags', 'searchKeywords', 'youtubeTags'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      systemInstruction:
        'You are a YouTube SEO specialist. Generate natural, keyword-rich, spam-free metadata optimized for YouTube Search and Suggested discovery.',
    },
  });

  const parsed = parseJsonSafe<Omit<SeoGeneratorResponse, 'tagCharacterCount'>>(response.text);
  if (!parsed || !parsed.description) {
    throw new Error('Failed to generate SEO metadata.');
  }
  const tagsJoined = (parsed.youtubeTags || []).join(', ');
  return {
    ...parsed,
    tagCharacterCount: tagsJoined.length,
  };
}

export async function runThumbnailStudio(params: {
  topic: string;
  style: string;
}): Promise<ThumbnailStudioResponse> {
  const ai = getAiClient();

  const prompt = `Design 4 distinct, high-CTR YouTube thumbnail concepts for:
Video Topic / Title: "${params.topic}"
Channel Visual Style: ${params.style || 'High-contrast futuristic science/mystery/tech documentary'}

For each of the 4 concepts, provide:
1. conceptNumber (1 to 4) and conceptName
2. emotionalTrigger (e.g., Awe, Mystery, Shocking Contrast, Scale Comparison)
3. thumbnailText (2 to 4 punchy words max — bold, readable on a phone screen; can be Hindi/Hinglish/English)
4. textPlacement ("left" | "right" | "top" | "center")
5. focalSubjectPosition ("left" | "right" | "center")
6. colorPalette (array of 3 hex codes like ["#0A0A12", "#7C3AED", "#FACC15"] providing strong figure-ground contrast)
7. visualLayoutSuggestion (specific guidance on foreground subject, background depth, facial expression/object scale, arrows/highlights if appropriate, and mobile legibility)
8. aiImagePrompt (a rich, detailed 16:9 image generation prompt describing subject, lighting, camera angle, depth of field, and color grading without cluttering text inside the prompt)`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          concepts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                conceptNumber: { type: Type.INTEGER },
                conceptName: { type: Type.STRING },
                emotionalTrigger: { type: Type.STRING },
                thumbnailText: { type: Type.STRING },
                textPlacement: { type: Type.STRING },
                focalSubjectPosition: { type: Type.STRING },
                colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
                visualLayoutSuggestion: { type: Type.STRING },
                aiImagePrompt: { type: Type.STRING },
              },
              required: [
                'conceptNumber',
                'conceptName',
                'emotionalTrigger',
                'thumbnailText',
                'textPlacement',
                'focalSubjectPosition',
                'colorPalette',
                'visualLayoutSuggestion',
                'aiImagePrompt',
              ],
            },
          },
        },
        required: ['topic', 'concepts'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      systemInstruction:
        'You are a YouTube thumbnail art director. Create clean, unmistakable visual concepts engineered for 16:9 mobile feeds.',
    },
  });

  const parsed = parseJsonSafe<ThumbnailStudioResponse>(response.text);
  if (!parsed || !Array.isArray(parsed.concepts)) {
    throw new Error('Failed to generate thumbnail concepts.');
  }
  return parsed;
}

export async function runContentPlanner(params: {
  niche: string;
  timeframe: '7-day' | '30-day';
  cadence: string;
}): Promise<ContentPlannerResponse> {
  const ai = getAiClient();
  const count = params.timeframe === '7-day' ? 7 : 30;

  const prompt = `Build a complete ${params.timeframe} (${count} days) YouTube Content Calendar for:
Channel Niche: "${params.niche}"
Upload Cadence / Mix: ${params.cadence || 'Balanced mix of Long-form deep dives and YouTube Shorts'}

Generate ${count} day entries (Day 1 to Day ${count}). Balance Shorts, Long-form videos, and strategic prep/research/community days if cadence suggests, or daily upload ideas so every day has an actionable creator plan. Keep each entry crisp, practical, and non-repetitive.`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          niche: { type: Type.STRING },
          timeframe: { type: Type.STRING },
          strategySummary: { type: Type.STRING },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: { type: Type.INTEGER },
                dayLabel: { type: Type.STRING },
                format: { type: Type.STRING },
                category: { type: Type.STRING },
                topic: { type: Type.STRING },
                workingTitle: { type: Type.STRING },
                hookIdea: { type: Type.STRING },
                productionTip: { type: Type.STRING },
              },
              required: [
                'dayNumber',
                'dayLabel',
                'format',
                'category',
                'topic',
                'workingTitle',
                'hookIdea',
                'productionTip',
              ],
            },
          },
        },
        required: ['niche', 'timeframe', 'strategySummary', 'days'],
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      systemInstruction:
        'You are a YouTube channel growth planner. Create realistic, sustainable, diverse content calendars that maximize audience retention and consistency.',
    },
  });

  const parsed = parseJsonSafe<ContentPlannerResponse>(response.text);
  if (!parsed || !Array.isArray(parsed.days)) {
    throw new Error('Failed to generate content calendar.');
  }
  return {
    ...parsed,
    timeframe: params.timeframe,
  };
}

export async function runVideoResearch(params: {
  topic: string;
}): Promise<VideoResearchResponse> {
  const ai = getAiClient();
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `Today's date is ${today}.
Perform live web research and strict fact-checking on this YouTube video topic:
"${params.topic}"

STRICT ACCURACY RULES:
1. Search live web sources (official agencies like NASA/ISRO, peer-reviewed research, reputable journalism, encyclopedic references).
2. NEVER fabricate statistics, dates, quotes, or URLs.
3. For every key claim or fact (provide 6 to 8 key facts), include:
   - The claim/fact
   - verificationStatus: "Verified" | "Context Needed" | "Unverified / Disputed"
   - Clear explanation grounded in sources
   - Exact sourceTitle, sourceDate (publication/update date found in search, or "Date not listed on source" if absent), and real sourceUrl
4. Explicitly state any knowledge gaps, common myths, or scientific caveats in "knowledgeGapsOrCaveats".
5. Provide 4 to 6 accurate, script-ready talking points.

Return ONLY valid JSON:
{
  "executiveSummary": "Accurate 2-3 sentence synthesis",
  "facts": [
    {
      "claim": "Specific factual statement",
      "verificationStatus": "Verified",
      "explanation": "Evidence from reliable source",
      "sourceTitle": "Source publication/article title",
      "sourceDate": "YYYY-MM-DD or Month YYYY",
      "sourceUrl": "https://..."
    }
  ],
  "knowledgeGapsOrCaveats": "Common misconceptions or caveats creators must avoid repeating",
  "scriptReadyTalkingPoints": ["Point 1", "Point 2"]
}`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      systemInstruction:
        'You are a rigorous documentary fact-checker. Verify every claim with live Google Search. Never fabricate information, dates, or URLs. Flag unverified claims honestly. Output strict valid JSON only.',
    },
  });

  const groundingSources = extractGroundingSources(response);
  let parsed = parseJsonSafe<
    Omit<VideoResearchResponse, 'topic' | 'researchedAt' | 'groundingSources'>
  >(response.text);

  if (!parsed && response.text) {
    const repair = await ai.models.generateContent({
      model: MODEL,
      contents: `Convert this verified research report into strict JSON without changing any facts, dates, or URLs:\n\n${response.text}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            facts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  claim: { type: Type.STRING },
                  verificationStatus: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  sourceTitle: { type: Type.STRING },
                  sourceDate: { type: Type.STRING },
                  sourceUrl: { type: Type.STRING },
                },
              },
            },
            knowledgeGapsOrCaveats: { type: Type.STRING },
            scriptReadyTalkingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
    });
    parsed = parseJsonSafe(repair.text);
  }

  if (!parsed || !Array.isArray(parsed.facts)) {
    throw new Error('Could not parse verified research report. Please try a clearer research query.');
  }

  return {
    topic: params.topic,
    researchedAt: new Date().toISOString(),
    executiveSummary: parsed.executiveSummary || '',
    facts: parsed.facts,
    knowledgeGapsOrCaveats: parsed.knowledgeGapsOrCaveats || '',
    scriptReadyTalkingPoints: parsed.scriptReadyTalkingPoints || [],
    groundingSources,
  };
}
