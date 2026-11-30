/**
 * Lightweight attribution for visitors arriving from AI answer engines.
 *
 * No analytics vendor is installed in this repo right now (no GA4/GTM container
 * and no PostHog key), so nothing is sent anywhere. The detector stays inert
 * until a real tag is present and then reuses that tag's existing event path:
 *
 *   - GA4 via gtag  -> gtag('event', 'ai_referral', {...})
 *   - GTM           -> dataLayer.push({ event: 'ai_referral', ... })
 *   - PostHog       -> posthog.capture('ai_referral', {...})
 *
 * One event per session per source: a visitor who reads three pages after
 * clicking a ChatGPT result is one referral, not three.
 */

const AI_SOURCES: Record<string, string> = {
  'chatgpt.com': 'chatgpt',
  'chat.openai.com': 'chatgpt',
  'perplexity.ai': 'perplexity',
  'claude.ai': 'claude',
  'gemini.google.com': 'gemini',
  'copilot.microsoft.com': 'copilot',
};

const STORAGE_KEY = 'fp:ai-referral';

interface AiReferral {
  source: string;
  host: string;
  landingPath: string;
}

/** Match a referrer host against the AI sources, subdomains included. */
export function aiSourceFor(hostname: string): string | null {
  const host = hostname.toLowerCase();
  for (const [domain, source] of Object.entries(AI_SOURCES)) {
    if (host === domain || host.endsWith(`.${domain}`)) return source;
  }
  return null;
}

/** Pure detection from a referrer string; exported for tests. */
export function detectAiReferral(referrer: string, path: string): AiReferral | null {
  if (!referrer) return null;
  let hostname: string;
  try {
    hostname = new URL(referrer).hostname;
  } catch {
    return null;
  }
  const source = aiSourceFor(hostname);
  return source ? { source, host: hostname, landingPath: path } : null;
}

function hasAnalytics(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    gtag?: unknown;
    posthog?: { capture?: unknown };
  };
  if (typeof w.gtag === 'function' || typeof w.posthog?.capture === 'function') return true;
  return Boolean(document.querySelector('script[src*="googletagmanager.com"], script[src*="posthog"]'));
}

function alreadyReported(key: string): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === key;
  } catch {
    return false;
  }
}

function remember(key: string) {
  try {
    sessionStorage.setItem(STORAGE_KEY, key);
  } catch {
    /* storage blocked; the event may repeat, which is harmless */
  }
}

function send(referral: AiReferral) {
  const payload = {
    ai_source: referral.source,
    referrer_host: referral.host,
    landing_path: referral.landingPath,
  };
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Array<Record<string, unknown>>;
    posthog?: { capture: (event: string, props: Record<string, unknown>) => void };
  };
  try {
    w.gtag?.('event', 'ai_referral', payload);
    w.dataLayer?.push({ event: 'ai_referral', ...payload });
    w.posthog?.capture('ai_referral', payload);
  } catch {
    /* never break the page over analytics */
  }
}

export function trackAiReferral(path = window.location.pathname) {
  const referral = detectAiReferral(document.referrer, path);
  if (!referral) return null;
  if (alreadyReported(referral.source)) return referral;
  remember(referral.source);
  if (hasAnalytics()) send(referral);
  return referral;
}
