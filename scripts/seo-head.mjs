import { absoluteUrl, htmlEscape } from './seo-lib.mjs';

// Replace template and previously injected tags with one route-owned set.
// `canonical: false` omits canonical and og:url (404 and app shells must not
// point at the homepage). `robots` sets the robots meta when the page asks.
export function applyHead(template, page) {
  const includeCanonical = page.canonical !== false;
  const url = includeCanonical ? absoluteUrl(page.path) : '';
  const fields = {
    description: page.description,
    'og:title': page.title,
    'og:description': page.description,
    'og:type': page.ogType || 'website',
    'twitter:title': page.title,
    'twitter:description': page.description,
  };
  if (includeCanonical) fields['og:url'] = url;
  let html = template
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
    .replace(/<link\b[^>]*>/gi, (tag) => /\brel\s*=\s*["']canonical["']/i.test(tag) ? '' : tag)
    .replace(/<meta\b[^>]*>/gi, (tag) => {
      const key = tag.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
      if (!key) return tag;
      if (!includeCanonical && key === 'og:url') return '';
      if (page.robots && key === 'robots') return '';
      return Object.hasOwn(fields, key) ? '' : tag;
    });
  const tags = [
    `<title>${htmlEscape(page.title)}</title>`,
    includeCanonical ? `<link rel="canonical" href="${htmlEscape(url)}" />` : '',
    page.robots ? `<meta name="robots" content="${htmlEscape(page.robots)}" />` : '',
    ...Object.entries(fields).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${htmlEscape(value)}" />`
    ),
  ].filter(Boolean);
  return html.replace('</head>', `${tags.join('\n')}\n</head>`);
}