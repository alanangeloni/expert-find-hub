// Writes public/llms.txt (llmstxt.org) from the shared SEO data layer, so the
// company description and key links match the Organization JSON-LD exactly.
// Runs via predev/prebuild alongside the sitemap generator.

import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { llmsTxt } from './seo-lib.mjs';

writeFileSync(resolve('public/llms.txt'), llmsTxt(), 'utf-8');
console.log('llms.txt written');
