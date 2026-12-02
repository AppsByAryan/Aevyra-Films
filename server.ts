import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  buildAevyraSystemInstruction,
  DEFAULT_GEMINI_MODEL,
  extractContextualLinks,
  FALLBACK_GEMINI_MODEL,
  isApiKeyConfigured,
  mapUpstreamGeminiError,
  resolveGeminiModel,
  SlidingWindowRateLimiter,
  validateChatPayload,
} from './src/lib/aevyraAiServer.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const REQUEST_TIMEOUT_MS = 20_000;

const rateLimiter = new SlidingWindowRateLimiter(12, 40);

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Upstream Gemini request timeout'));
    }, ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  const handleHealth = (_req: express.Request, res: express.Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: isApiKeyConfigured(process.env.GEMINI_API_KEY),
    });
  };

  // Lightweight availability checks (matches Cloudflare Pages GET /api/chat as well)
  app.get('/api/chat', handleHealth);
  app.get('/api/chat/health', handleHealth);

  // Secure server-side Gemini endpoint for Aevyra AI
  app.post('/api/chat', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const ip = getClientIp(req);
    const rate = rateLimiter.check(ip);
    if (!rate.allowed) {
      if (rate.retryAfterSec) {
        res.setHeader('Retry-After', String(rate.retryAfterSec));
      }
      return res.status(429).json({
        code: 'RATE_LIMITED',
        error:
          'You have sent several messages in a short time. Please pause for a moment before continuing.',
      });
    }

    const validation = validateChatPayload(req.body);
    if (!validation.ok) {
      return res.status(validation.status).json({
        code: validation.code,
        error: validation.error,
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!isApiKeyConfigured(apiKey)) {
      return res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Aevyra AI is currently unavailable because the studio AI service key is not configured yet.',
      });
    }

    const primaryModel = resolveGeminiModel(process.env.GEMINI_MODEL);
    const systemInstruction = buildAevyraSystemInstruction();

    const ai = new GoogleGenAI({
      apiKey: apiKey!.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = validation.messages.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    }));

    const callModel = async (targetModel: string) => {
      const config: {
        systemInstruction: string;
        thinkingConfig?: { thinkingLevel: ThinkingLevel };
      } = {
        systemInstruction,
      };

      if (targetModel.startsWith('gemini-4-')) {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }

      return withTimeout(
        ai.models.generateContent({
          model: targetModel,
          contents,
          config,
        }),
        REQUEST_TIMEOUT_MS
      );
    };

    try {
      let response;
      try {
        response = await callModel(primaryModel);
      } catch (primaryErr) {
        const primaryStatus =
          typeof primaryErr === 'object' && primaryErr !== null && 'status' in primaryErr
            ? Number((primaryErr as { status?: unknown }).status)
            : NaN;
        if (primaryStatus === 503 && primaryModel === DEFAULT_GEMINI_MODEL) {
          response = await callModel(FALLBACK_GEMINI_MODEL);
        } else {
          throw primaryErr;
        }
      }

      const replyText = (response.text ?? '').trim();
      if (!replyText) {
        return res.status(502).json({
          code: 'EMPTY_RESPONSE',
          error:
            'Aevyra AI could not compose a reply just now. Please try asking again.',
        });
      }

      const latestUserMessage =
        validation.messages[validation.messages.length - 1]?.text ?? '';
      const links = extractContextualLinks(latestUserMessage, replyText);

      return res.json({
        reply: replyText,
        links,
      });
    } catch (err) {
      const mapped = mapUpstreamGeminiError(err);
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? (err as { status?: unknown }).status
          : undefined;
      console.warn('[Aevyra AI] Upstream request failed:', {
        mappedCode: mapped.code,
        upstreamStatus: status ?? null,
      });
      return res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.error,
      });
    }
  });

  // Handle malformed JSON payloads safely without leaking stack traces
  app.use(
    (
      err: Error & { status?: number; type?: string },
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err?.type === 'entity.parse.failed' || err?.type === 'entity.too.large') {
        return res.status(400).json({
          code: 'INVALID_REQUEST',
          error: 'The request payload could not be processed.',
        });
      }
      return next(err);
    }
  );

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return res.status(404).send('Production build not found. Run npm run build first.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aevyra Films server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Aevyra Films server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
