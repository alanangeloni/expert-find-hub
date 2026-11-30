import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function parseRedirects(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [from, to, status = '302'] = line.split(/\s+/);
      return { from, to, status: Number(status) };
    });
}

function matchOne(pattern, path) {
  let source = '';
  for (let i = 0; i < pattern.length; i++) {
    const char = pattern[i];
    if (char === '*') {
      source += '(?<splat>.*)';
      continue;
    }
    if (char === ':') {
      const name = /^([A-Za-z]\w*)/.exec(pattern.slice(i + 1));
      if (name) {
        source += `(?<${name[1]}>[^/]+)`;
        i += name[1].length;
        continue;
      }
    }
    source += /[.+?^${}()|[\]\\]/.test(char) ? `\\${char}` : char;
  }
  const match = new RegExp(`^${source}$`).exec(path);
  if (!match) return null;
  return { ...match.groups };
}

function resolve(rules, path) {
  for (const rule of rules) {
    const groups = matchOne(rule.from, path);
    if (!groups) continue;
    let to = rule.to;
    for (const [key, value] of Object.entries(groups)) {
      if (value === undefined) continue;
      to = to.replaceAll(`:${key}`, value);
    }
    return { ...rule, location: to };
  }
  return null;
}

const rules = parseRedirects(readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8'));

test('unknown URLs are not rewritten to the homepage', () => {
  assert.equal(rules.some((rule) => rule.from === '/*' && rule.to === '/index.html'), false);
  assert.equal(rules.some((rule) => rule.status === 200 && rule.to === '/index.html'), false);
});

test('legacy paths redirect and filtered advisor URLs are not redirected away', () => {
  assert.deepEqual(resolve(rules, '/index.html'), { from: '/index.html', to: '/', status: 301, location: '/' });
  assert.equal(resolve(rules, '/category/investing/')?.location, '/services/investment-management');
  assert.equal(resolve(rules, '/category/investing')?.status, 301);
  assert.equal(resolve(rules, '/finpro/anything')?.location, '/');
  assert.equal(resolve(rules, '/finpro/anything')?.status, 301);
  assert.equal(resolve(rules, '/finpro/advisors/jane-doe')?.location, '/advisors/jane-doe');
  assert.equal(resolve(rules, '/finpro/services/investment-management')?.location, '/services/investment-management');
  assert.equal(resolve(rules, '/finpro/blog/a-guide')?.location, '/blog/a-guide');
  assert.equal(resolve(rules, '/advisors')?.status, 200);
  assert.equal(resolve(rules, '/advisors')?.location, '/advisors/index.html');
  assert.equal(rules.some((rule) => rule.from.includes('?')), false);
});

test('signed-in routes use the app shell and public pages keep their files', () => {
  assert.equal(resolve(rules, '/auth/signin')?.location, '/spa.html');
  assert.equal(resolve(rules, '/auth/signin')?.status, 200);
  assert.equal(resolve(rules, '/admin/blog/edit/some-post')?.location, '/spa.html');
  assert.equal(resolve(rules, '/terms')?.location, '/terms/index.html');
  assert.equal(resolve(rules, '/privacy')?.status, 200);
});
