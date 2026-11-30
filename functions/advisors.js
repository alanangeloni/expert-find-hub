// Serves /advisors on Cloudflare's asset server. A query string is still this
// same document, so the clean directory would be indexed once per filter.
// Keep the canonical on /advisors and add noindex,follow only for those URLs.
// This file is path-specific on purpose: a site-wide middleware would stop
// _redirects from running.

import { injectFacetRobots, isAdvisorsFacetUrl } from '../scripts/advisors-robots.mjs';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const response = await context.next();
  if (context.request.method !== 'GET') return response;
  if (!isAdvisorsFacetUrl(url.pathname, url.search)) return response;
  const type = response.headers.get('content-type') || '';
  if (!type.includes('text/html')) return response;

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('x-robots-tag', 'noindex, follow');
  return new Response(injectFacetRobots(await response.text()), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
