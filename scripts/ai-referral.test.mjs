import test from 'node:test';
import assert from 'node:assert/strict';
import { detectAiReferral, aiSourceFor } from '../src/lib/aiReferral.ts';

const cases = [
  ['https://chatgpt.com/c/abc', 'chatgpt'],
  ['https://chat.openai.com/share/1', 'chatgpt'],
  ['https://www.perplexity.ai/search?q=x', 'perplexity'],
  ['https://claude.ai/chat/123', 'claude'],
  ['https://gemini.google.com/app', 'gemini'],
  ['https://copilot.microsoft.com/chats/1', 'copilot'],
  ['https://sub.chatgpt.com/c/abc', 'chatgpt'],
];

test('AI referrers map to a stable source label', () => {
  for (const [referrer, source] of cases) {
    const referral = detectAiReferral(referrer, '/advisors');
    assert.ok(referral, `expected a referral for ${referrer}`);
    assert.equal(referral.source, source);
    assert.equal(referral.landingPath, '/advisors');
    assert.equal(aiSourceFor(new URL(referrer).hostname), source);
  }
});

test('search engines, social, and direct traffic are not AI referrals', () => {
  for (const referrer of [
    'https://www.google.com/search?q=financial+advisor',
    'https://www.bing.com/search?q=x',
    'https://www.linkedin.com/feed/',
    'https://x.com/status/1',
    '',
    'not a url',
  ]) {
    assert.equal(detectAiReferral(referrer, '/'), null, referrer);
  }
});

test('lookalike domains do not match', () => {
  for (const referrer of ['https://chatgpt.com.evil.example/', 'https://notclaude.ai/', 'https://perplexity.ai.example.com/']) {
    assert.equal(detectAiReferral(referrer, '/'), null, referrer);
  }
});
