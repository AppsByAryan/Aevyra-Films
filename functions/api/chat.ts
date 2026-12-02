/**
 * Cloudflare Pages Function — /api/chat
 *
 * Automatically deployed by Cloudflare Pages alongside `dist/`.
 * Configure these in Cloudflare Pages -> Settings -> Environment Variables:
 *   - GEMINI_API_KEY         (Secret, required for Aevyra AI)
 *   - GEMINI_MODEL           (Optional plain text override, defaults to "gemini-4-hydrogen")
 *   - GEMINI_FALLBACK_MODEL  (Optional plain text override, defaults to "gemini-3.1-flash-lite";
 *                             set to "none" to disable automatic fallback)
 *   - SESSION_SIGNING_SECRET (Optional Secret >= 16 chars for stateless HMAC visitor session tokens)
 *
 * IMPORTANT — Rate Limiting & Spending Cap Notice:
 *   The isolate in-memory limiter and Cloudflare per-colo Cache API (`caches.default`) limiter
 *   implemented below are best-effort local protections only. Because Cloudflare Pages Functions
 *   execute across distributed edge locations and cache entries can be evicted at any time,
 *   they do NOT provide a global rate limit or a global spending cap.
 *
 * Recommended Production Protection (Cloudflare Platform-Level):
 *   1. In Cloudflare Dashboard -> Security -> WAF -> Rate limiting rules, create a rule:
 *        - Expression: (http.request.method eq "POST" and http.request.uri.path eq "/api/chat")
 *        - Characteristic: IP (client IP)
 *        - Threshold: 12 requests per 1 minute (adjust to traffic needs)
 *        - Action: Block or Managed Challenge
 *   2. Configure Google AI Studio / Google Cloud API quotas and budget alerts on the project
 *      owning GEMINI_API_KEY to enforce an actual spending ceiling.
 */

import {
  buildAevyraSystemInstruction,
  buildSessionSetCookieHeader,
  evaluateVisitorSession,
  extractContextualLinks,
  isApiKeyConfigured,
  isOriginAllowed,
  issueNextSessionToken,
  mapUpstreamGeminiError,
  resolveFallbackModel,
  resolveGeminiModel,
  resolveSessionSigningSecret,
  SESSION_HEADER_NAME,
  shouldTryFallbackModel,
  SlidingWindowRateLimiter,
  validateChatPayload,
} from '../../src/lib/aevyraAiServer.ts';

interface PagesEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  GEMINI_FALLBACK_MODEL?: string;
  SESSION_SIGNING_SECRET?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
  waitUntil?: (promise: Promise<unknown>) => void;
}

interface CloudflareCacheStorage {
  default?: Cache;
}

const REQUEST_TIMEOUT_MS = 20_000;
const MAX_REQUESTS_PER_MINUTE = 12;
const MAX_REQUESTS_PER_HOUR = 40;

// Best-effort isolate-local fallback limiter (per edge isolate only; not global)
const isolateRateLimiter = new SlidingWindowRateLimiter(
  MAX_REQUESTS_PER_MINUTE,
  MAX_REQUESTS_PER_HOUR
);

function jsonResponse(payload: unknown, status = 200, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getEdgeDefaultCache(): Cache | null {
  const storage = (globalThis as unknown as { caches?: CloudflareCacheStorage }).caches;
  return storage?.default ?? null;
}

/**
 * Best-effort per-edge-colo fixed-window rate limit backed by Cloudflare's Cache API.
 * Survives isolate restarts within the same edge location at zero paid add-on cost,
 * but is NOT globally synchronized across Cloudflare data centers and NOT a spending cap.
 */
async function checkEdgeCacheBucket(options: {
  cache: Cache;
  bucketKey: string;
  limit: number;
  windowSeconds: number;
  nowMs: number;
  waitUntil?: (promise: Promise<unknown>) => void;
}): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const windowMs = options.windowSeconds * 1000;
  const windowId = Math.floor(options.nowMs / windowMs);
  const cacheUrl = `https://rate-limit.aevyra.internal/chat/${options.bucketKey}/${windowId}`;
  const cacheRequest = new Request(cacheUrl, { method: 'GET' });

  let currentCount = 0;
  const existing = await options.cache.match(cacheRequest);
  if (existing) {
    const parsed = Number.parseInt(await existing.text(), 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      currentCount = parsed;
    }
  }

  if (currentCount >= options.limit) {
    const resetMs = (windowId + 1) * windowMs;
    const retryAfterSec = Math.max(1, Math.ceil((resetMs - options.nowMs) / 1000));
    return { allowed: false, retryAfterSec };
  }

  const nextResponse = new Response(String(currentCount + 1), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': `public, max-age=${options.windowSeconds}`,
    },
  });

  const writePromise = options.cache.put(cacheRequest, nextResponse);
  if (options.waitUntil) {
    options.waitUntil(writePromise);
  } else {
    await writePromise;
  }

  return { allowed: true };
}

async function checkCloudflareRateLimit(
  clientIp: string,
  waitUntil?: (promise: Promise<unknown>) => void
): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const isolateResult = isolateRateLimiter.check(clientIp);
  if (!isolateResult.allowed) {
    return isolateResult;
  }

  const cache = getEdgeDefaultCache();
  if (!cache) {
    return { allowed: true };
  }

  const nowMs = Date.now();
  const safeIp = encodeURIComponent(clientIp);

  try {
    const minuteCheck = await checkEdgeCacheBucket({
      cache,
      bucketKey: `m/${safeIp}`,
      limit: MAX_REQUESTS_PER_MINUTE,
      windowSeconds: 60,
      nowMs,
      waitUntil,
    });
    if (!minuteCheck.allowed) {
      return minuteCheck;
    }

    const hourCheck = await checkEdgeCacheBucket({
      cache,
      bucketKey: `h/${safeIp}`,
      limit: MAX_REQUESTS_PER_HOUR,
      windowSeconds: 3600,
      nowMs,
      waitUntil,
    });
    return hourCheck;
  } catch {
    // Fall back to isolate limiter result if Cache API is unavailable
    return { allowed: true };
  }
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const apiKey = context.env.GEMINI_API_KEY;
  const signingSecret = resolveSessionSigningSecret(
    context.env.SESSION_SIGNING_SECRET,
    apiKey
  );

  const session = await evaluateVisitorSession({
    cookieHeader: context.request.headers.get('cookie'),
    sessionHeader: context.request.headers.get(SESSION_HEADER_NAME),
    secret: signingSecret,
  });

  return jsonResponse({
    configured: isApiKeyConfigured(apiKey),
    session: {
      used: session.used,
      limit: session.limit,
      remaining: session.remaining,
    },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const requestUrl = new URL(context.request.url);
  const expectedHost = context.request.headers.get('host') || requestUrl.host;

  if (!isOriginAllowed(context.request.headers.get('origin'), expectedHost)) {
    return jsonResponse(
      {
        code: 'ORIGIN_NOT_ALLOWED',
        error: 'Cross-origin requests to Aevyra AI are not allowed.',
      },
      403
    );
  }

  const contentType = context.request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      {
        code: 'UNSUPPORTED_MEDIA_TYPE',
        error: 'Requests to Aevyra AI must use application/json.',
      },
      415
    );
  }

  const clientIp =
    context.request.headers.get('cf-connecting-ip') ||
    context.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';

  const rate = await checkCloudflareRateLimit(clientIp, context.waitUntil);
  if (!rate.allowed) {
    return jsonResponse(
      {
        code: 'RATE_LIMITED',
        error:
          'You have sent several messages in a short time. Please pause for a moment before continuing.',
      },
      429,
      rate.retryAfterSec ? { 'Retry-After': String(rate.retryAfterSec) } : undefined
    );
  }

  let body: unknown;
  try {
    const raw = await context.request.text();
    if (raw.length > 16_384) {
      return jsonResponse(
        { code: 'PAYLOAD_TOO_LARGE', error: 'The request payload is too large.' },
        413
      );
    }
    body = JSON.parse(raw);
  } catch {
    return jsonResponse(
      { code: 'INVALID_REQUEST', error: 'The request payload could not be processed.' },
      400
    );
  }

  const validation = validateChatPayload(body);
  if (!validation.ok) {
    return jsonResponse({ code: validation.code, error: validation.error }, validation.status);
  }

  const apiKey = context.env.GEMINI_API_KEY;
  const signingSecret = resolveSessionSigningSecret(
    context.env.SESSION_SIGNING_SECRET,
    apiKey
  );

  const session = await evaluateVisitorSession({
    cookieHeader: context.request.headers.get('cookie'),
    sessionHeader: context.request.headers.get(SESSION_HEADER_NAME),
    secret: signingSecret,
  });

  if (!session.allowed) {
    return jsonResponse(
      {
        code: 'SESSION_LIMIT',
        error:
          'You have reached the message limit for this session. Please reach Aevyra Films directly via WhatsApp or email.',
        session: {
          used: session.used,
          limit: session.limit,
          remaining: 0,
        },
      },
      429
    );
  }

  if (!isApiKeyConfigured(apiKey)) {
    return jsonResponse(
      {
        code: 'API_KEY_MISSING',
        error:
          'Aevyra AI is currently unavailable because the studio AI service key is not configured yet.',
        session: {
          used: session.used,
          limit: session.limit,
          remaining: session.remaining,
        },
      },
      503
    );
  }

  const primaryModel = resolveGeminiModel(context.env.GEMINI_MODEL);
  const fallbackModel = resolveFallbackModel(context.env.GEMINI_FALLBACK_MODEL, primaryModel);
  const systemInstruction = buildAevyraSystemInstruction();

  const invokeModel = async (targetModel: string) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      targetModel
    )}:generateContent`;

    const requestBody: {
      systemInstruction: { parts: Array<{ text: string }> };
      contents: Array<{ role: string; parts: Array<{ text: string }> }>;
      generationConfig?: { thinkingConfig?: { thinkingLevel: string } };
    } = {
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: validation.messages.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
    };

    if (targetModel.startsWith('gemini-4-')) {
      requestBody.generationConfig = {
        thinkingConfig: { thinkingLevel: 'LOW' },
      };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey!.trim(),
          'User-Agent': 'aistudio-build',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return upstream;
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  };

  try {
    let upstream = await invokeModel(primaryModel);
    let upstreamErrorText = '';

    if (!upstream.ok) {
      upstreamErrorText = await upstream.text().catch(() => '');
      if (
        fallbackModel &&
        shouldTryFallbackModel({ status: upstream.status, message: upstreamErrorText })
      ) {
        upstream = await invokeModel(fallbackModel);
        upstreamErrorText = upstream.ok ? '' : await upstream.text().catch(() => '');
      }
    }

    if (!upstream.ok) {
      const mapped = mapUpstreamGeminiError({
        status: upstream.status,
        message: upstreamErrorText,
      });
      return jsonResponse(
        {
          code: mapped.code,
          error: mapped.error,
          session: {
            used: session.used,
            limit: session.limit,
            remaining: session.remaining,
          },
        },
        mapped.status
      );
    }

    const data = (await upstream.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const replyText = (
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('') ?? ''
    ).trim();

    if (!replyText) {
      return jsonResponse(
        {
          code: 'EMPTY_RESPONSE',
          error:
            'Aevyra AI could not compose a reply just now. Please try asking again.',
          session: {
            used: session.used,
            limit: session.limit,
            remaining: session.remaining,
          },
        },
        502
      );
    }

    const { state: nextSession, token: nextToken } = await issueNextSessionToken(
      session,
      signingSecret
    );
    const isHttps = requestUrl.protocol === 'https:';

    const latestUserMessage =
      validation.messages[validation.messages.length - 1]?.text ?? '';
    const links = extractContextualLinks(latestUserMessage, replyText);

    return jsonResponse(
      {
        reply: replyText,
        links,
        session: {
          used: nextSession.used,
          limit: nextSession.limit,
          remaining: nextSession.remaining,
          token: nextToken,
        },
      },
      200,
      {
        'Set-Cookie': buildSessionSetCookieHeader(nextToken, isHttps),
      }
    );
  } catch (err) {
    const mapped = mapUpstreamGeminiError(err);
    return jsonResponse(
      {
        code: mapped.code,
        error: mapped.error,
        session: {
          used: session.used,
          limit: session.limit,
          remaining: session.remaining,
        },
      },
      mapped.status
    );
  }
}
