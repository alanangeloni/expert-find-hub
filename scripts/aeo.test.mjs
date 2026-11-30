import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { collectPages, llmsTxt, organizationSchema, ORG_DESCRIPTION, AI_SUMMARY } from './seo-lib.mjs';

test('robots.txt names every AI crawler and points at the sitemap', () => {
  const robots = readFileSync('public/robots.txt', 'utf8');
  for (const agent of [
    'GPTBot',
    'OAI-SearchBot',
    'ClaudeBot',
    'anthropic-ai',
    'PerplexityBot',
    'Google-Extended',
  ]) {
    const block = robots.match(new RegExp(`User-agent: ${agent}\\n([\\s\\S]*?)(\\n\\n|\\nSitemap|$)`));
    assert.ok(block, `${agent} block missing`);
    assert.match(block[1], /Allow: \//, `${agent} is not allowed`);
  }
  assert.match(robots, /^Sitemap: https:\/\/financialprofessional\.com\/sitemap\.xml$/m);
  assert.ok(!/Disallow: \/$/m.test(robots), 'robots.txt must not block the whole site');
});

test('llms.txt follows llmstxt.org and shares the one company description', () => {
  const text = readFileSync('public/llms.txt', 'utf8');
  assert.ok(text.startsWith('# Financial Professional\n'));
  assert.ok(text.includes(`> ${ORG_DESCRIPTION}`));
  assert.ok(text.includes('## Key pages'));
  assert.ok(text.includes('https://financialprofessional.com/advisors'));
  assert.equal(text, llmsTxt(), 'committed llms.txt must match the generated source');
});

test('organization schema carries the same description sitewide', () => {
  const schema = organizationSchema();
  assert.equal(schema['@type'], 'Organization');
  assert.equal(schema.description, ORG_DESCRIPTION);
  assert.equal(AI_SUMMARY.length > 0, true);
});

test('no code-generated page metadata claims fiduciary status or vetting', async () => {
  // Profile, firm and blog pages carry CMS copy the advisor/firm supplied, so
  // they are out of scope here; those are listed in the PR for manual cleanup.
  const CMS_PREFIXES = ['/advisors/', '/accountants/', '/firms/', '/accounting-firms/', '/blog/'];
  const pages = (await collectPages()).filter(
    (p) => !CMS_PREFIXES.some((prefix) => p.path.startsWith(prefix))
  );
  assert.ok(pages.length > 20, 'expected the static and landing-page set');
  const offenders = pages.filter((p) =>
    /\bvetted\b|\b100%\s+fiduciary|every\s+(advisor|match|professional)\s+(is|commits)\b/i.test(
      `${p.title} ${p.description}`
    )
  );
  assert.deepEqual(
    offenders.map((p) => p.path),
    []
  );
});

test('no shipped source file still markets the directory as vetted or 100% fiduciary', () => {
  const files = execSync(
    "git ls-files 'src/**/*.tsx' 'src/**/*.ts' '*.html' 'scripts/*.mjs' 'public/*.txt' 'public/*.xml'",
    { encoding: 'utf8' }
  )
    .split('\n')
    .filter(Boolean)
    // Product code that reads or labels an advisor's own field is fine.
    .filter((f) => !f.endsWith('public/sitemap.xml'));

  const violations = [];
  for (const file of files) {
    const body = readFileSync(file, 'utf8');
    const lines = body.split('\n');
    lines.forEach((line, i) => {
      if (/\bvetted\b/i.test(line) || /100%\s*fiduciary/i.test(line)) {
        violations.push(`${file}:${i + 1}: ${line.trim()}`);
      }
    });
  }
  assert.deepEqual(violations, []);
});
