import test from 'node:test';
import assert from 'node:assert/strict';
import { injectFacetRobots, injectFacetScript, isAdvisorsFacetUrl } from './advisors-robots.mjs';

const page = `<!doctype html><html><head><title>Advisors</title><link rel="canonical" href="https://financialprofessional.com/advisors" /></head><body></body></html>`;

test('only /advisors query variants are faceted', () => {
  assert.equal(isAdvisorsFacetUrl('/advisors', ''), false);
  assert.equal(isAdvisorsFacetUrl('/advisors/', '?'), false);
  assert.equal(isAdvisorsFacetUrl('/advisors', '?specialties=retirement-planning'), true);
  assert.equal(isAdvisorsFacetUrl('/advisors/', '?state=Texas&q=fee'), true);
  assert.equal(isAdvisorsFacetUrl('/blog', '?category=Investing'), false);
  assert.equal(isAdvisorsFacetUrl('/advisors/someone', '?specialties=retirement-planning'), false);
});

test('faceted HTML keeps the /advisors canonical and gains noindex,follow', () => {
  const html = injectFacetRobots(page);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(html.includes('href="https://financialprofessional.com/advisors"'));
  assert.ok(html.includes('<meta name="robots" content="noindex, follow" />'));
  const again = injectFacetRobots(html.replace('noindex, follow', 'index, follow'));
  assert.equal((again.match(/name="robots"/g) || []).length, 1);
  assert.ok(again.includes('content="noindex, follow"'));
});

test('the advisors document includes one query guard script', () => {
  const html = injectFacetScript(injectFacetScript(page));
  assert.equal((html.match(/data-advisors-facet/g) || []).length, 1);
  assert.ok(html.includes('noindex, follow'));
});
