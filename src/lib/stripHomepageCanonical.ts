// The homepage file is what unknown and client-only URLs used to receive.
// Its canonical and og:url point at /. Drop those tags on every other path
// so a non-home route cannot keep the homepage as its canonical.

const HOME_ORIGIN = 'https://financialprofessional.com';

export function isHomepageUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed === '/' || trimmed === HOME_ORIGIN || trimmed === `${HOME_ORIGIN}/`) return true;
  try {
    const url = new URL(trimmed, HOME_ORIGIN);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    return url.origin === HOME_ORIGIN && path === '/' && !url.search;
  } catch {
    return false;
  }
}

export function stripHomepageCanonical(pathname: string) {
  if (typeof document === 'undefined') return;
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return;

  document.querySelectorAll('link[rel="canonical"]').forEach((node) => {
    if (isHomepageUrl(node.getAttribute('href'))) node.remove();
  });
  document.querySelectorAll('meta[property="og:url"]').forEach((node) => {
    if (isHomepageUrl(node.getAttribute('content'))) node.remove();
  });
}
