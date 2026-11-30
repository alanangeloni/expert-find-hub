// Faceted /advisors URLs share one static HTML file with the clean directory.
// The canonical stays /advisors. noindex,follow is added only when a query is present.

export const FACET_ROBOTS = 'noindex, follow';

const ROBOTS_META = `<meta name="robots" content="${FACET_ROBOTS}" />`;

export function isAdvisorsFacetUrl(pathname, search) {
  const path = String(pathname || '/').replace(/\/+$/, '') || '/';
  if (path !== '/advisors') return false;
  const query = String(search || '');
  if (!query || query === '?') return false;
  const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
  return [...params.keys()].length > 0;
}

// Puts the robots meta in the served HTML. Used by the edge middleware so
// crawlers that do not run JavaScript still see noindex,follow.
export function injectFacetRobots(html) {
  if (/<meta\b[^>]*\bname\s*=\s*["']robots["']/i.test(html)) {
    return html.replace(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/i, ROBOTS_META);
  }
  if (!html.includes('</head>')) return `${ROBOTS_META}\n${html}`;
  return html.replace('</head>', `${ROBOTS_META}\n</head>`);
}

// Backup for hosts that serve the static file unchanged. Runs before paint
// and adds the same meta when the request has a query string.
export function advisorsFacetScript() {
  return `<script data-advisors-facet>(function(){try{var s=window.location.search;if(!s||s==="?")return;if(document.head.querySelector('meta[name="robots"]'))return;var m=document.createElement("meta");m.name="robots";m.content="${FACET_ROBOTS}";document.head.appendChild(m);}catch(e){}})();</script>`;
}

export function injectFacetScript(html) {
  if (html.includes('data-advisors-facet')) return html;
  const script = advisorsFacetScript();
  if (!html.includes('</head>')) return `${html}\n${script}`;
  return html.replace('</head>', `${script}\n</head>`);
}
