/// <reference types="chrome" />

/**
 * AI Hub Browser Extension — Content Script
 * Detects AI provider/model pages and injects a floating badge
 * that shows free tier info, pricing, community rating, and alternatives.
 *
 * Uses chrome.storage for caching. Never includes API keys.
 * Data mirrors the project's free-tier comparison schema.
 */

/* ── Types ─────────────────────────────────────────────────────── */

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

interface CachedData {
  models: FreeTierInfo[];
  timestamp: number;
}

interface DetectionResult {
  provider: string;
  providerName: string;
  model?: string;
  modelName?: string;
  url: string;
}

/* ── Provider Detection Rules ──────────────────────────────────── */

const PROVIDER_PATTERNS: Record<string, { name: string; patterns: RegExp[] }> = {
  openai: {
    name: 'OpenAI',
    patterns: [/api\.openai\.com/, /platform\.openai\.com/, /openai\.com\/(chat|api|pricing)/],
  },
  anthropic: {
    name: 'Anthropic',
    patterns: [/anthropic\.com\/(api|pricing|research)/],
  },
  google: {
    name: 'Google',
    patterns: [
      /developers\.google\.com\/ai\/gemini/,
      /google\.com\/gemini/,
    ],
  },
  deepmind: {
    name: 'DeepMind',
    patterns: [/deepmind\.com/],
  },
  mistral: {
    name: 'Mistral AI',
    patterns: [/mistral\.ai/],
  },
  cohere: {
    name: 'Cohere',
    patterns: [/cohere\.com/],
  },
  huggingface: {
    name: 'Hugging Face',
    patterns: [/huggingface\.co/],
  },
  together: {
    name: 'Together AI',
    patterns: [/together\.ai/],
  },
  groq: {
    name: 'Groq',
    patterns: [/groq\.com/],
  },
  perplexity: {
    name: 'Perplexity',
    patterns: [/perplexity\.ai/],
  },
  openrouter: {
    name: 'OpenRouter',
    patterns: [/openrouter\.ai/],
  },
  aws: {
    name: 'AWS (Bedrock)',
    patterns: [/aws\.amazon\.com.*bedrock/, /bedrock\.aws\.amazon\.com/],
  },
  azure: {
    name: 'Microsoft Azure',
    patterns: [/azure\.microsoft\.com.*ai/, /azure\.com.*openai/],
  },
};

/* ── Sample Fallback Data ────────────────────────────────────────
 * Shown ONLY when the AI Hub API is unreachable (no cache, no network).
 * When rendered, the overlay footer labels it as unverified sample data.
 */
const FALLBACK_FREE_TIERS: FreeTierInfo[] = [
  {
    providerSlug: 'openai', providerName: 'OpenAI', modelSlug: 'gpt-4o-mini', modelName: 'GPT-4o Mini',
    freeTierLimit: 'Limited on free plan', freeTierUnits: 'requests/month', inputPrice: 0.15,
    outputPrice: 0.60, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: '1d ago',
  },
  {
    providerSlug: 'openai', providerName: 'OpenAI', modelSlug: 'gpt-4o', modelName: 'GPT-4o',
    freeTierLimit: 'Azure free account credits', freeTierUnits: 'credits', inputPrice: 2.50,
    outputPrice: 10.00, contextWindow: 128000, freeTierAvailability: 'none', lastUpdated: '3d ago',
  },
  {
    providerSlug: 'anthropic', providerName: 'Anthropic', modelSlug: 'claude-3-5-haiku', modelName: 'Claude 3.5 Haiku',
    freeTierLimit: 'Limited requests/min', freeTierUnits: 'requests/min', inputPrice: 0.25,
    outputPrice: 1.25, contextWindow: 200000, freeTierAvailability: 'limited', lastUpdated: '3d ago',
  },
  {
    providerSlug: 'google', providerName: 'Google', modelSlug: 'gemini-2.0-flash', modelName: 'Gemini 2.0 Flash',
    freeTierLimit: '15 req/sec, 1M tokens/day', freeTierUnits: 'tokens/day', inputPrice: 0.07,
    outputPrice: 0.35, contextWindow: 1000000, freeTierAvailability: 'generous', lastUpdated: '2d ago',
  },
  {
    providerSlug: 'mistral', providerName: 'Mistral AI', modelSlug: 'mistral-large', modelName: 'Mistral Large',
    freeTierLimit: 'Free tier with limits', freeTierUnits: 'tokens/day', inputPrice: 2.00,
    outputPrice: 6.00, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: '5d ago',
  },
  {
    providerSlug: 'cohere', providerName: 'Cohere', modelSlug: 'command-r', modelName: 'Command R',
    freeTierLimit: 'Limited API access', freeTierUnits: 'requests/month', inputPrice: 0.50,
    outputPrice: 1.50, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: '2d ago',
  },
  {
    providerSlug: 'meta', providerName: 'Meta (via Together)', modelSlug: 'llama-3.3-70b', modelName: 'Llama 3.3 70B',
    freeTierLimit: 'Trial credits only', freeTierUnits: 'credits', inputPrice: 0.50,
    outputPrice: 0.70, contextWindow: 128000, freeTierAvailability: 'none', lastUpdated: '4d ago',
  },
];

/* ── Alternative Models Map ────────────────────────────────────── */

const ALTERNATIVES: Record<string, string[]> = {
  'gpt-4o': ['gpt-4o-mini', 'claude-3-5-haiku', 'gemini-2.0-flash'],
  'gpt-4o-mini': ['claude-3-5-haiku', 'gemini-2.0-flash'],
  'claude-3-5-haiku': ['gpt-4o-mini', 'mistral-large'],
  'gemini-2.0-flash': ['gpt-4o-mini', 'claude-3-5-haiku'],
  'mistral-large': ['gpt-4o-mini', 'command-r'],
  'command-r': ['mistral-large', 'llama-3.3-70b'],
  'llama-3.3-70b': ['command-r', 'mistral-large'],
};

/* ── DOM Detection ─────────────────────────────────────────────── */

function detectProviderFromUrl(): DetectionResult | null {
  const url = window.location.href;
  for (const [slug, provider] of Object.entries(PROVIDER_PATTERNS)) {
    if (provider.patterns.some(p => p.test(url))) {
      return { provider: slug, providerName: provider.name, url };
    }
  }
  return null;
}

function detectProviderFromDom(): DetectionResult | null {
  // Check for common AI provider page indicators
  const openaiEl = document.querySelector('meta[name="description"]:not([content=""])');
  const ogTitle = document.querySelector('meta[property="og:title"]') as HTMLMetaElement;
  const title = document.title?.toLowerCase() ?? '';

  for (const [slug, provider] of Object.entries(PROVIDER_PATTERNS)) {
    // Check title/meta for provider name
    if (ogTitle?.content?.toLowerCase().includes(provider.name.toLowerCase()) ||
        title.includes(provider.name.toLowerCase()) ||
        document.body?.textContent?.toLowerCase().includes(provider.name.toLowerCase())) {
      return { provider: slug, providerName: provider.name, url: window.location.href };
    }
  }
  return null;
}

function detectModelFromDom(): string | null {
  const title = document.title ?? '';
  const path = window.location.pathname;

  // Common model slug patterns in URLs
  const modelMatch = path.match(/\/(gpt-|claude-|gemini-|mistral-|command-|llama-|qwen-|deepseek-)[\w-]+/i);
  if (modelMatch) return modelMatch[0].replace(/^\//, '');

  // Check meta description or OpenGraph for model names
  const ogDesc = document.querySelector('meta[property="og:description"]') as HTMLMetaElement;
  if (ogDesc?.content) {
    const modelPatterns = ['gpt-4o', 'gpt-4o-mini', 'claude-3', 'gemini-2', 'mistral-large', 'command-r'];
    for (const m of modelPatterns) {
      if (ogDesc.content.toLowerCase().includes(m)) return m;
    }
  }
  return null;
}

/* ── Storage Helper ────────────────────────────────────────────── */

async function getCachedData(): Promise<CachedData | null> {
  try {
    const result = await chrome.storage.local.get(['aiHubData', 'aiHubTimestamp']);
    const data = result.aiHubData as FreeTierInfo[] | undefined;
    const ts = result.aiHubTimestamp as number | undefined;
    if (data && ts) {
      // Cache valid for 6 hours
      if (Date.now() - ts < 6 * 60 * 60 * 1000) {
        return { models: data, timestamp: ts };
      }
    }
  } catch {
    // chrome.storage may not be available in all contexts
  }
  return null;
}

async function cacheData(models: FreeTierInfo[]): Promise<void> {
  try {
    await chrome.storage.local.set({
      aiHubData: models,
      aiHubTimestamp: Date.now(),
    });
  } catch {
    // Storage may be blocked
  }
}

interface TiersResult {
  tiers: FreeTierInfo[];
  /** true when neither the cache nor the API could provide data. */
  isSample: boolean;
}

/**
 * Data resolution order: fresh cache → live fetch through the background
 * worker (which caches the result) → clearly-labelled sample fallback.
 */
async function getTiers(forceLive = false): Promise<TiersResult> {
  if (!forceLive) {
    const cached = await getCachedData();
    if (cached) return { tiers: cached.models, isSample: false };
  }

  try {
    const response = await chrome.runtime.sendMessage({ type: 'AI_HUB_FETCH_LIVE' });
    if (response?.live && Array.isArray(response.models) && response.models.length > 0) {
      return { tiers: response.models as FreeTierInfo[], isSample: false };
    }
  } catch {
    // Background worker unavailable (e.g. just updated) — fall through.
  }

  return { tiers: FALLBACK_FREE_TIERS, isSample: true };
}

/* ── UI Injection ──────────────────────────────────────────────── */

function createBadge(): HTMLElement {
  const badge = document.createElement('div');
  badge.id = 'ai-hub-badge';
  badge.innerHTML = `
    <span class="ai-hub-badge-icon">🤖</span>
    <span class="ai-hub-badge-text">AI Hub</span>
  `;
  return badge;
}

function createOverlay(provider: DetectionResult, model: string | undefined, tiers: FreeTierInfo[], isSample: boolean): HTMLElement {
  const overlay = document.createElement('div');
  overlay.id = 'ai-hub-overlay';

  const freeTiers = tiers.filter(
    t => t.providerSlug === provider.provider || t.providerName === provider.providerName
  );

  const matchedTier = freeTiers.find(t => t.modelSlug === model || !model);
  const alternatives = model ? ALTERNATIVES[model] ?? [] : [];

  const availabilityLabel = matchedTier
    ? matchedTier.freeTierAvailability === 'generous' ? '🟢 Generous Free Tier'
      : matchedTier.freeTierAvailability === 'limited' ? '🟡 Limited Free Tier'
      : '🔴 Paid Only'
    : '⚪ Data Not Available';

  const freeTierInfo = matchedTier
    ? `<div class="ai-hub-section">
        <div class="ai-hub-label">Free Tier</div>
        <div class="ai-hub-value">${availabilityLabel}</div>
        <div class="ai-hub-detail">${matchedTier.freeTierLimit} (${matchedTier.freeTierUnits})</div>
        <div class="ai-hub-pricing">Input: $${matchedTier.inputPrice}/1M · Output: $${matchedTier.outputPrice}/1M</div>
        <div class="ai-hub-detail">Context: ${matchedTier.contextWindow.toLocaleString()} tokens</div>
       </div>`
    : `<div class="ai-hub-section"><div class="ai-hub-label">Free Tier</div><div class="ai-hub-value">No data for this page</div></div>`;

  const altHtml = alternatives.length > 0
    ? `<div class="ai-hub-section">
        <div class="ai-hub-label">Alternative Models</div>
        ${alternatives.map(a => `<div class="ai-hub-alt-item">${a}</div>`).join('')}
       </div>`
    : '';

  const footer = isSample
    ? '⚠ Sample data — AI Hub API unreachable'
    : 'Live data from AI Hub';

  overlay.innerHTML = `
    <div class="ai-hub-panel">
      <div class="ai-hub-header">
        <span class="ai-hub-title">🤖 AI Hub</span>
        <button class="ai-hub-close" id="ai-hub-close">✕</button>
      </div>
      <div class="ai-hub-provider">${provider.providerName}</div>
      ${model ? `<div class="ai-hub-model">Model: ${model}</div>` : ''}
      ${freeTierInfo}
      ${altHtml}
      <div class="ai-hub-footer">${footer}</div>
    </div>
  `;

  // Close button handler
  overlay.querySelector('#ai-hub-close')?.addEventListener('click', () => {
    overlay.remove();
    const existingBadge = document.getElementById('ai-hub-badge');
    if (existingBadge) existingBadge.style.display = '';
  });

  return overlay;
}

function showBadge(provider: DetectionResult): void {
  // Remove any existing badge
  const existing = document.getElementById('ai-hub-badge');
  if (existing) existing.remove();

  const badge = createBadge();
  badge.addEventListener('click', async () => {
    // Remove existing overlay if any
    const existingOverlay = document.getElementById('ai-hub-overlay');
    if (existingOverlay) existingOverlay.remove();

    const model = detectModelFromDom();
    const { tiers, isSample } = await getTiers();
    const overlay = createOverlay(provider, model ?? undefined, tiers, isSample);
    document.body.appendChild(overlay);

    badge.style.display = 'none';
  });

  // Style the badge
  Object.assign(badge.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: '999999',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: 'linear-gradient(135deg, #1c2029, #232833)',
    border: '1px solid #2b313d',
    borderRadius: '12px',
    color: '#e6e9ef',
    fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    userSelect: 'none' as const,
  });

  badge.addEventListener('mouseenter', () => {
    badge.style.transform = 'scale(1.05)';
    badge.style.boxShadow = '0 6px 20px rgba(79,140,255,0.3)';
  });
  badge.addEventListener('mouseleave', () => {
    badge.style.transform = 'scale(1)';
    badge.style.boxShadow = '0 4px 12px rgba(0,0,0,0.4)';
  });

  document.body.appendChild(badge);
}

/* ── Init ──────────────────────────────────────────────────────── */

async function init(): Promise<void> {
  try {
    const urlDetection = detectProviderFromUrl();
    const domDetection = detectProviderFromDom();

    const provider = urlDetection ?? domDetection;
    if (!provider) return;

    // Warm the cache in the background; the badge works offline via the
    // labelled sample fallback until the API answers.
    const cached = await getCachedData();
    if (!cached) {
      chrome.runtime.sendMessage({ type: 'AI_HUB_FETCH_LIVE' }).catch(() => undefined);
    }

    showBadge(provider);
  } catch (err) {
    console.warn('[AI Hub Extension] Init error:', err);
  }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
