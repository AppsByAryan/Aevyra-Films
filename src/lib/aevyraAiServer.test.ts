import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAevyraSystemInstruction,
  DEFAULT_GEMINI_MODEL,
  extractContextualLinks,
  isApiKeyConfigured,
  mapUpstreamGeminiError,
  MAX_MESSAGE_CHARS,
  resolveGeminiModel,
  SlidingWindowRateLimiter,
  validateChatPayload,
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

test('buildAevyraSystemInstruction grounds Aevyra AI in verified studio facts and safety rules', () => {
  const prompt = buildAevyraSystemInstruction();
  assert.ok(prompt.includes('Aevyra AI'));
  assert.ok(prompt.includes('The Unsent Letters'));
  assert.ok(prompt.includes('+91 9817112409'));
  assert.ok(prompt.includes('getveltrixai@gmail.com'));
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

test('mapUpstreamGeminiError maps quota, timeout, auth, and generic failures safely', () => {
  assert.equal(mapUpstreamGeminiError({ status: 429, message: 'RESOURCE_EXHAUSTED' }).code, 'QUOTA_EXCEEDED');
  assert.equal(mapUpstreamGeminiError(new Error('Upstream Gemini request timeout')).code, 'UPSTREAM_TIMEOUT');
  assert.equal(mapUpstreamGeminiError({ status: 403, message: 'PERMISSION_DENIED' }).code, 'API_KEY_INVALID');
  assert.equal(mapUpstreamGeminiError(new Error('secret key xyz leaked')).error.includes('xyz'), false);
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
