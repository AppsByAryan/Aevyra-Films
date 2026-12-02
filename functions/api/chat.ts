/**
 * Cloudflare Pages Function — /api/chat
 *
 * Automatically deployed by Cloudflare Pages alongside `dist/`.
 * Configure these in Cloudflare Pages -> Settings -> Environment Variables:
 *   - GEMINI_API_KEY (Secret, required for Aevyra AI)
 *   - GEMINI_MODEL   (Optional plain text override, defaults to "gemini-4-hydrogen")
 */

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
} from '../../src/lib/aevyraAiServer.ts';

interface PagesEnv {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
}

const REQUEST_TIMEOUT_MS = 20_000;
const rateLimiter = new SlidingWindowRateLimiter(12, 40);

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

export async function onRequestGet(context: PagesContext): Promise<Response> {
  return jsonResponse({
    configured: isApiKeyConfigured(context.env.GEMINI_API_KEY),
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const clientIp =
    context.request.headers.get('cf-connecting-ip') ||
    context.request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';

  const rate = rateLimiter.check(clientIp);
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
  if (!isApiKeyConfigured(apiKey)) {
    return jsonResponse(
      {
        code: 'API_KEY_MISSING',
        error:
          'Aevyra AI is currently unavailable because the studio AI service key is not configured yet.',
      },
      503
    );
  }

  const primaryModel = resolveGeminiModel(context.env.GEMINI_MODEL);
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
    if (upstream.status === 503 && primaryModel === DEFAULT_GEMINI_MODEL) {
      upstream = await invokeModel(FALLBACK_GEMINI_MODEL);
    }

    if (!upstream.ok) {
      const errorData = await upstream.text().catch(() => '');
      const mapped = mapUpstreamGeminiError({
        status: upstream.status,
        message: errorData,
      });
      return jsonResponse({ code: mapped.code, error: mapped.error }, mapped.status);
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
        },
        502
      );
    }

    const latestUserMessage =
      validation.messages[validation.messages.length - 1]?.text ?? '';
    const links = extractContextualLinks(latestUserMessage, replyText);

    return jsonResponse({
      reply: replyText,
      links,
    });
  } catch (err) {
    const mapped = mapUpstreamGeminiError(err);
    return jsonResponse({ code: mapped.code, error: mapped.error }, mapped.status);
  }
}
