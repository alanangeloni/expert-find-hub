// Writes a fully rendered HTML file per public route: page body (text, links),
// the route's own head tags (title, description, canonical, Open Graph) and
// its JSON-LD, so crawlers get complete content before any JavaScript runs.
// Runs after the client and server builds. Never fails the build: a route
// that cannot render falls back to head-only HTML.

import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { collectPages } from './seo-lib.mjs';
import { applyHead } from './seo-head.mjs';
import { injectFacetScript } from './advisors-robots.mjs';

const DIST = resolve('dist');
const SSR_ENTRY = resolve('dist-ssr/entry-server.js');

// JSON inside <script> must not be able to close the tag.
const safeJson = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function applyBody(html, page, rendered) {
  const boot =
    `<script>window.__PRERENDER_PATH__=${safeJson(page.path)};` +
    `window.__RQ_STATE__=${safeJson(rendered.state)};</script>`;
  return html
    .replace('<!--app-html-->', rendered.appHtml)
    .replace('</head>', `${rendered.scriptTags}\n${boot}\n</head>`);
}

function outputPath(path) {
  if (path === '/') return join(DIST, 'index.html');
  const dir = join(DIST, ...path.replace(/^\/|\/$/g, '').split('/'));
  mkdirSync(dir, { recursive: true });
  return join(dir, 'index.html');
}

async function run() {
  const indexPath = join(DIST, 'index.html');
  if (!existsSync(indexPath)) {
    console.warn('prerender: dist/index.html missing, skipping');
    return;
  }
  const template = readFileSync(indexPath, 'utf-8');
  const pages = await collectPages();

  let render = null;
  try {
    ({ render } = await import(pathToFileURL(SSR_ENTRY).href));
  } catch (err) {
    console.warn('prerender: server bundle unavailable, writing head tags only:', err.message);
  }

  let full = 0;
  let headOnly = 0;
  const started = Date.now();
  const renderPage = async (page) => {
    let html = applyHead(template, page);
    if (render) {
      try {
        const rendered = await render(page.path);
        html = applyBody(html, page, rendered);
        full += 1;
      } catch (err) {
        console.warn(`prerender: ${page.path} rendered head only:`, err.message);
        headOnly += 1;
      }
    } else {
      headOnly += 1;
    }
    if (page.path === '/advisors') html = injectFacetScript(html);
    writeFileSync(outputPath(page.path), html);
  };

  const CLIENT_SHELL_ROUTES = [
    '/auth/signin',
    '/auth/signup',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/admin/blog',
    '/admin/blog/new',
    '/admin/entities',
    '/advisor-profile',
    '/app',
  ];

  // Unknown URLs must not receive the homepage. 404.html is what Cloudflare's
  // asset server returns, with status 404, when no file matches. Client-only
  // routes get a shell with no homepage canonical.
  const writeEdgePages = async () => {
    const notFound = {
      path: '/404',
      title: 'Page Not Found | Financial Professional',
      description: 'The page you are looking for could not be found.',
      canonical: false,
      robots: 'noindex, nofollow',
    };
    let notFoundHtml = applyHead(template, notFound);
    if (render) {
      try {
        const rendered = await render('/404');
        notFoundHtml = applyBody(notFoundHtml, { path: '/404' }, rendered);
      } catch (err) {
        console.warn('prerender: 404 rendered head only:', err.message);
      }
    }
    writeFileSync(join(DIST, '404.html'), notFoundHtml);

    const shell = applyHead(template, {
      path: '/spa',
      title: 'Financial Professional',
      description: 'Financial Professional',
      canonical: false,
      robots: 'noindex, nofollow',
    }).replace('<!--app-html-->', '');
    writeFileSync(join(DIST, 'spa.html'), shell);
    for (const route of CLIENT_SHELL_ROUTES) {
      const dir = join(DIST, ...route.replace(/^\//, '').split('/'));
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'index.html'), shell);
    }
  };

  // A few routes at a time: data fetching is network-bound.
  const queue = [...pages];
  const CONCURRENCY = 8;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await renderPage(queue.shift());
    })
  );
  await writeEdgePages();
  console.log(
    `prerender: ${full} full pages, ${headOnly} head-only, ${((Date.now() - started) / 1000).toFixed(1)}s`
  );
}

run()
  .catch((err) => console.warn('prerender: skipped due to error:', err.message))
  .finally(() => process.exit(0));
