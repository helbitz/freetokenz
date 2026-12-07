/// <reference types="chrome" />

/**
 * AI Hub Extension — Background Service Worker (Manifest V3)
 *
 * Handles installation defaults, message routing, and — crucially — live data
 * fetches from the AI Hub public API (content scripts and popups cannot hold
 * host permissions themselves; the SW fetches on their behalf).
 */

const DEFAULT_API_BASE = 'http://localhost:5000';
const FETCH_TIMEOUT_MS = 8000;

interface FreeTierInfo {
  providerSlug: string;
  providerName: string;
  modelSlug: string;
  modelName: string;
  freeTierLimit: string;
  freeTierUnits: string;
  inputPrice: number;
  outputPrice: number;
  contextWindow: number;
  freeTierAvailability: 'generous' | 'limited' | 'none';
  lastUpdated: string;
}

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.storage.local.set({
      aiHubAutoDetect: true,
      aiHubShowAlternatives: true,
      aiHubFavorites: [],
      aiHubApiBase: DEFAULT_API_BASE,
    });
    console.log('[AI Hub] Extension installed. Default settings initialized.');
  } else if (details.reason === 'update') {
    const thisVersion = chrome.runtime.getManifest().version;
    console.log(`[AI Hub] Updated to version ${thisVersion}.`);
  }
});

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Honest mapping from the server's AccessType vocabulary to the badge scale. */
function availabilityFromAccess(accessType: string): FreeTierInfo['freeTierAvailability'] {
  switch (accessType) {
    case 'CompletelyFree':
    case 'FreeTier':
      return 'generous';
    case 'FreeButRequiresPaymentMethod':
      return 'none';
    default:
      return 'limited';
  }
}

async function fetchJson(url: string): Promise<any> {
  const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

/**
 * Live free-tier directory: public free-offers joined to public pricing by
 * model+provider name. Both endpoints are the keyless public API (§51).
 */
async function fetchLiveFreeTiers(): Promise<FreeTierInfo[]> {
  const stored = await chrome.storage.local.get(['aiHubApiBase']);
  const base = (stored.aiHubApiBase as string) || DEFAULT_API_BASE;

  const [offersRes, pricingRes] = await Promise.all([
    fetchJson(`${base}/api/public/free-offers`),
    fetchJson(`${base}/api/public/pricing`).catch(() => ({ data: [] })), // pricing is best-effort
  ]);

  const offers: any[] = offersRes?.data ?? [];
  const pricing: any[] = pricingRes?.data ?? [];
  const priceFor = (providerName: string, modelName: string) =>
    pricing.find(p => p.providerName === providerName && p.modelName === modelName);

  return offers.map(o => {
    const price = priceFor(o.providerName, o.modelName);
    return {
      providerSlug: slugify(o.providerName ?? ''),
      providerName: o.providerName ?? 'Unknown',
      modelSlug: slugify(o.modelName ?? ''),
      modelName: o.modelName ?? 'Unknown',
      freeTierLimit: o.requestsPerDay ? `${o.requestsPerDay} requests/day` : (o.accessType ?? 'Free access'),
      freeTierUnits: o.accessType ?? '',
      inputPrice: price?.inputCostPerM ?? 0,
      outputPrice: price?.outputCostPerM ?? 0,
      contextWindow: o.contextWindow ?? price?.contextWindow ?? 0,
      freeTierAvailability: availabilityFromAccess(o.accessType ?? ''),
      lastUpdated: 'live',
    } satisfies FreeTierInfo;
  });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'AI_HUB_FETCH_LIVE') {
    fetchLiveFreeTiers()
      .then(models => {
        chrome.storage.local.set({ aiHubData: models, aiHubTimestamp: Date.now() });
        sendResponse({ models, live: true });
      })
      .catch(err => sendResponse({ models: [], live: false, error: String(err?.message ?? err) }));
    return true; // async response
  }

  if (message.type === 'AI_HUB_GET_FREE_TIERS') {
    chrome.storage.local.get(['aiHubData'], (result) => {
      sendResponse({ models: result.aiHubData ?? [] });
    });
    return true;
  }

  if (message.type === 'AI_HUB_GET_FAVORITES') {
    chrome.storage.local.get(['aiHubFavorites'], (result) => {
      sendResponse({ favorites: result.aiHubFavorites ?? [] });
    });
    return true;
  }
});
