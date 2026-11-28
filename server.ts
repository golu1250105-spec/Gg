import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import {
  formatGeminiError,
  runCompetitorAnalyzer,
  runContentPlanner,
  runScriptGenerator,
  runSeoGenerator,
  runThumbnailStudio,
  runTitleGenerator,
  runTrendingRadar,
  runVideoResearch,
  runViralTopicFinder,
} from './server/gemini.ts';
import { deleteLibraryItem, listLibraryItems, saveLibraryItem } from './server/libraryStore.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/ai/trending-radar', async (req, res) => {
    try {
      const { category = 'All', region = 'India & Global', query = '' } = req.body ?? {};
      const data = await runTrendingRadar({ category, region, query });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/viral-topics', async (req, res) => {
    try {
      const { niche, audience = '', formatPreference = 'Mix of Long-form and Shorts' } = req.body ?? {};
      if (!niche || typeof niche !== 'string' || !niche.trim()) {
        res.status(400).json({ error: 'Please enter a niche or topic seed.' });
        return;
      }
      const data = await runViralTopicFinder({ niche: niche.trim(), audience, formatPreference });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/competitor-analyzer', async (req, res) => {
    try {
      const { target, languageFocus = 'Hindi, Hinglish & Global English' } = req.body ?? {};
      if (!target || typeof target !== 'string' || !target.trim()) {
        res.status(400).json({ error: 'Please enter a channel name, video URL, or niche keyword.' });
        return;
      }
      const data = await runCompetitorAnalyzer({ target: target.trim(), languageFocus });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/titles', async (req, res) => {
    try {
      const { topic, languageMix = 'Mix of Hindi & Hinglish', tone = 'Curiosity-Driven' } = req.body ?? {};
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a video topic.' });
        return;
      }
      const data = await runTitleGenerator({ topic: topic.trim(), languageMix, tone });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/script', async (req, res) => {
    try {
      const {
        topic,
        duration = '60-second',
        style = 'Engaging & Suspenseful',
        language = 'Hinglish',
      } = req.body ?? {};
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a video topic or title.' });
        return;
      }
      const validDurations = ['30-second', '60-second', '3-minute', '5-minute'];
      const safeDuration = validDurations.includes(duration) ? duration : '60-second';
      const data = await runScriptGenerator({
        topic: topic.trim(),
        duration: safeDuration,
        style,
        language,
      });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/seo', async (req, res) => {
    try {
      const { topic, summary = '', language = 'Hindi & Hinglish' } = req.body ?? {};
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a video title or topic.' });
        return;
      }
      const data = await runSeoGenerator({ topic: topic.trim(), summary, language });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/thumbnails', async (req, res) => {
    try {
      const { topic, style = 'Futuristic Science & Mystery' } = req.body ?? {};
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a video topic or title.' });
        return;
      }
      const data = await runThumbnailStudio({ topic: topic.trim(), style });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/planner', async (req, res) => {
    try {
      const { niche, timeframe = '7-day', cadence = 'Balanced Shorts & Long-form' } = req.body ?? {};
      if (!niche || typeof niche !== 'string' || !niche.trim()) {
        res.status(400).json({ error: 'Please enter your channel niche.' });
        return;
      }
      const safeTimeframe = timeframe === '30-day' ? '30-day' : '7-day';
      const data = await runContentPlanner({
        niche: niche.trim(),
        timeframe: safeTimeframe,
        cadence,
      });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/research', async (req, res) => {
    try {
      const { topic } = req.body ?? {};
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        res.status(400).json({ error: 'Please enter a topic or claim to research and fact-check.' });
        return;
      }
      const data = await runVideoResearch({ topic: topic.trim() });
      res.json(data);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/library', async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : undefined;
      const type = typeof req.query.type === 'string' ? req.query.type : undefined;
      const items = await listLibraryItems(q, type);
      res.json({ items });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load library.' });
    }
  });

  app.post('/api/library', async (req, res) => {
    try {
      const { type, title, summary = '', content, tags = [] } = req.body ?? {};
      if (!type || !title || !content) {
        res.status(400).json({ error: 'Type, title, and content are required.' });
        return;
      }
      const item = await saveLibraryItem({ type, title, summary, content, tags });
      res.status(201).json({ item });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to save item.' });
    }
  });

  app.delete('/api/library/:id', async (req, res) => {
    try {
      const deleted = await deleteLibraryItem(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Library item not found.' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete item.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SONU CREATOR AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
