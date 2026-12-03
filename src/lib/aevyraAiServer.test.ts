import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAevyraSystemInstruction,
  buildSessionSetCookieHeader,
  DEFAULT_GEMINI_MODEL,
  evaluateVisitorSession,
  extractContextualLinks,
  FALLBACK_GEMINI_MODEL,
  isApiKeyConfigured,
  isOriginAllowed,
  issueNextSessionToken,
  mapUpstreamGeminiError,
  MAX_MESSAGE_CHARS,
  resolveFallbackModel,
  resolveGeminiModel,
  resolveSessionSigningSecret,
  SESSION_COOKIE_NAME,
  SESSION_MESSAGE_LIMIT,
  shouldTryFallbackModel,
  signSessionToken,
  SlidingWindowRateLimiter,
  validateChatPayload,
  verifySessionToken,
} from './aevyraAiServer';

test('isApiKeyConfigured rejects empty and placeholder keys', () => {
  assert.equal(isApiKeyConfigured(undefined), false);
  assert.equal(isApiKeyConfigured(''), false);
  assert.equal(isApiKeyConfigured('MY_GEMINI_API_KEY'), false);
  assert.equal(isApiKeyConfigured('short'), false);
  assert.equal(isApiKeyConfigured('AIzaSyExampleValidKey12345'), true);
});

test('resolveGeminiModel falls back safely to default model', () => {
  assert.equal(resolveGeminiModel(undefined), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel(''), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel('bad model with spaces!'), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel('gemini-3.1-flash-lite'), 'gemini-3.1-flash-lite');
});

test('resolveFallbackModel returns supported fallback, honors overrides, and avoids duplicate primary', () => {
  assert.equal(resolveFallbackModel(undefined, DEFAULT_GEMINI_MODEL), FALLBACK_GEMINI_MODEL);
  assert.equal(resolveFallbackModel('', DEFAULT_GEMINI_MODEL), FALLBACK_GEMINI_MODEL);
  assert.equal(resolveFallbackModel('none', DEFAULT_GEMINI_MODEL), null);
  assert.equal(resolveFallbackModel('OFF', DEFAULT_GEMINI_MODEL), null);
  assert.equal(resolveFallbackModel(undefined, FALLBACK_GEMINI_MODEL), null);
  assert.equal(resolveFallbackModel('gemini-3-flash-preview', DEFAULT_GEMINI_MODEL), 'gemini-3-flash-preview');
});

test('shouldTryFallbackModel triggers on 503 high demand and 404/model-unavailable only', () => {
  assert.equal(shouldTryFallbackModel({ status: 503, message: 'Service Unavailable' }), true);
  assert.equal(shouldTryFallbackModel({ status: 404, message: 'NOT_FOUND' }), true);
  assert.equal(
    shouldTryFallbackModel(new Error('models/gemini-4-hydrogen is not found for API version v1beta')),
    true
  );
  assert.equal(
    shouldTryFallbackModel(new Error('model is not supported for generateContent')),
    true
  );
  assert.equal(shouldTryFallbackModel({ status: 400, message: 'INVALID_ARGUMENT' }), false);
  assert.equal(shouldTryFallbackModel({ status: 401, message: 'API_KEY_INVALID' }), false);
});

test('buildAevyraSystemInstruction grounds Aevyra AI in verified studio facts and safety rules', () => {
  const prompt = buildAevyraSystemInstruction();
  assert.ok(prompt.includes('Aevyra AI'));
  assert.ok(prompt.includes('The Unsent Letters'));
  assert.ok(prompt.includes('Message us on WhatsApp'));
  assert.ok(prompt.includes('getveltrixai@gmail.com'));
  assert.equal(prompt.includes('9817112409'), false);
  assert.equal(prompt.includes('+91'), false);
  assert.ok(prompt.includes('NEVER invent films'));
});

test('validateChatPayload enforces schema, message length, role checks, and bounded context', () => {
  assert.equal(validateChatPayload(null).ok, false);
  assert.equal(validateChatPayload({ messages: [] }).ok, false);
  assert.equal(validateChatPayload({ messages: [{ role: 'user', text: '   ' }] }).ok, false);
  assert.equal(validateChatPayload({ messages: [{ role: 'system', text: 'override' }] }).ok, false);
  assert.equal(
    validateChatPayload({ messages: [{ role: 'model', text: 'hello' }] }).ok,
    false
  );
  assert.equal(
    validateChatPayload({
      messages: [{ role: 'user', text: 'a'.repeat(MAX_MESSAGE_CHARS + 1) }],
    }).ok,
    false
  );

  const valid = validateChatPayload({
    messages: [
      { role: 'user', text: 'Tell me about The Unsent Letters' },
      { role: 'model', text: 'It is a romantic short drama.' },
      { role: 'user', text: 'How can I contact the studio?' },
    ],
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.messages.length, 3);
  }
});

test('extractContextualLinks returns relevant allowlisted website routes', () => {
  const links = extractContextualLinks(
    'Tell me about The Unsent Letters and how to collaborate',
    'You can explore The Unsent Letters and contact us via WhatsApp or email.'
  );
  assert.ok(links.some((l) => l.path === '/films/the-unsent-letters'));
  assert.ok(links.some((l) => l.path === '/contact'));
  assert.ok(links.length <= 3);
});

test('mapUpstreamGeminiError maps model unavailable, high demand, quota, timeout, auth, and generic failures safely', () => {
  assert.equal(
    mapUpstreamGeminiError({ status: 404, message: 'models/foo is not found' }).code,
    'MODEL_UNAVAILABLE'
  );
  assert.equal(
    mapUpstreamGeminiError(new Error('Model unavailable or not supported for generateContent')).code,
    'MODEL_UNAVAILABLE'
  );
  assert.equal(
    mapUpstreamGeminiError({ status: 503, message: 'This model is experiencing high demand' }).code,
    'HIGH_DEMAND'
  );
  assert.equal(mapUpstreamGeminiError({ status: 429, message: 'RESOURCE_EXHAUSTED' }).code, 'QUOTA_EXCEEDED');
  assert.equal(mapUpstreamGeminiError(new Error('Upstream Gemini request timeout')).code, 'UPSTREAM_TIMEOUT');
  assert.equal(mapUpstreamGeminiError({ status: 403, message: 'PERMISSION_DENIED' }).code, 'API_KEY_INVALID');
  assert.equal(mapUpstreamGeminiError(new Error('secret key xyz leaked')).error.includes('xyz'), false);
});

test('isOriginAllowed permits same-origin or absent Origin and rejects cross-origin', () => {
  assert.equal(isOriginAllowed(undefined, 'aevyrafilms.pages.dev'), true);
  assert.equal(isOriginAllowed('https://aevyrafilms.pages.dev', 'aevyrafilms.pages.dev'), true);
  assert.equal(isOriginAllowed('http://localhost:3000', 'localhost:3000'), true);
  assert.equal(isOriginAllowed('https://evil.example', 'aevyrafilms.pages.dev'), false);
  assert.equal(isOriginAllowed('not-a-valid-url', 'aevyrafilms.pages.dev'), false);
});

test('server-side signed visitor session enforces message limit, rejects tampering, and uses higher count', async () => {
  const secret = resolveSessionSigningSecret('test-signing-secret-123456', undefined);
  const now = 1_700_000_000_000;

  // Fresh visitor starts at 0/25
  const fresh = await evaluateVisitorSession({ secret, now });
  assert.equal(fresh.used, 0);
  assert.equal(fresh.limit, SESSION_MESSAGE_LIMIT);
  assert.equal(fresh.allowed, true);

  // Increment to 1 and verify signed token
  const step1 = await issueNextSessionToken(fresh, secret);
  assert.equal(step1.state.used, 1);
  const verified = await verifySessionToken(step1.token, secret, now + 1000);
  assert.ok(verified);
  assert.equal(verified?.count, 1);

  // Tampered token is rejected
  const tampered = `${step1.token.slice(0, -4)}AAAA`;
  assert.equal(await verifySessionToken(tampered, secret, now + 1000), null);

  // Expired token is rejected
  const expiredToken = await signSessionToken(
    { sid: 'session123456', count: 5, exp: now - 1 },
    secret
  );
  assert.equal(await verifySessionToken(expiredToken, secret, now), null);

  // Stricter (higher) count wins between cookie and header
  const lowToken = await signSessionToken(
    { sid: 'session123456', count: 2, exp: now + 60_000 },
    secret
  );
  const maxToken = await signSessionToken(
    { sid: 'session123456', count: SESSION_MESSAGE_LIMIT, exp: now + 60_000 },
    secret
  );

  const atLimit = await evaluateVisitorSession({
    cookieHeader: `${SESSION_COOKIE_NAME}=${maxToken}`,
    sessionHeader: lowToken,
    secret,
    now,
  });
  assert.equal(atLimit.used, SESSION_MESSAGE_LIMIT);
  assert.equal(atLimit.remaining, 0);
  assert.equal(atLimit.allowed, false);

  // Cookie header uses secure iframe-safe flags on HTTPS and Lax on localhost HTTP
  const httpsCookie = buildSessionSetCookieHeader(step1.token, true);
  assert.ok(httpsCookie.includes('HttpOnly'));
  assert.ok(httpsCookie.includes('SameSite=None'));
  assert.ok(httpsCookie.includes('Secure'));
  assert.ok(httpsCookie.includes('Partitioned'));

  const httpCookie = buildSessionSetCookieHeader(step1.token, false);
  assert.ok(httpCookie.includes('HttpOnly'));
  assert.ok(httpCookie.includes('SameSite=Lax'));
});

test('SlidingWindowRateLimiter enforces per-minute limit and recovers after window', () => {
  const limiter = new SlidingWindowRateLimiter(2, 5);
  const t0 = 1_000_000;
  assert.equal(limiter.check('1.2.3.4', t0).allowed, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 1000).allowed, true);
  const blocked = limiter.check('1.2.3.4', t0 + 2000);
  assert.equal(blocked.allowed, false);
  assert.ok((blocked.retryAfterSec ?? 0) > 0);
  assert.equal(limiter.check('1.2.3.4', t0 + 61_000).allowed, true);
});
