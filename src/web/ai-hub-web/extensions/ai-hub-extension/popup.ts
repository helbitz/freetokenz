/// <reference types="chrome" />

/**
 * AI Hub Browser Extension — Popup Script
 * Search, detected offers, favorites, settings, and live refresh.
 * Data resolution: fresh cache → live fetch via background worker →
 * clearly-labelled sample fallback.
 */

/* ── Types ─────────────────────────────────────────────────────── */

interface OfferItem {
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

/* ── Sample fallback (rendered ONLY when the API is unreachable) ── */

const FALLBACK_OFFERS: OfferItem[] = [
  { providerSlug: 'openai', providerName: 'OpenAI', modelSlug: 'gpt-4o-mini', modelName: 'GPT-4o Mini', freeTierLimit: 'Limited on free plan', freeTierUnits: 'requests/month', inputPrice: 0.15, outputPrice: 0.60, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: 'sample' },
  { providerSlug: 'google', providerName: 'Google', modelSlug: 'gemini-2.0-flash', modelName: 'Gemini 2.0 Flash', freeTierLimit: '15 req/sec, 1M tokens/day', freeTierUnits: 'tokens/day', inputPrice: 0.07, outputPrice: 0.35, contextWindow: 1000000, freeTierAvailability: 'generous', lastUpdated: 'sample' },
];

/* ── State ─────────────────────────────────────────────────────── */

let favorites: string[] = [];
let searchQuery = '';
let offers: OfferItem[] = [];
let isSample = false;
let autoDetect = true;
let showAlternatives = true;

/* ── Init ──────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  loadFavorites();
  loadOffers(false);
  setupEventListeners();
});

/* ── Data loading ──────────────────────────────────────────────── */

function renderSampleBanner(): string {
  return isSample
    ? '<div class="ai-hub-empty-hint" style="padding:8px 12px">⚠ Sample data — AI Hub API unreachable. Set the API URL in Settings, then Refresh.</div>'
    : '';
}

async function loadOffers(forceLive: boolean): Promise<void> {
  if (!forceLive) {
    const cached = await new Promise<{ models: OfferItem[]; fresh: boolean }>(resolve => {
      chrome.storage.local.get(['aiHubData', 'aiHubTimestamp'], (result) => {
        const data = result.aiHubData as OfferItem[] | undefined;
        const ts = result.aiHubTimestamp as number | undefined;
        const fresh = !!data && !!ts && Date.now() - ts < 6 * 60 * 60 * 1000;
        resolve({ models: data ?? [], fresh });
      });
    });
    if (cached.fresh && cached.models.length > 0) {
      offers = cached.models;
      isSample = false;
      renderOffers();
      renderFavorites();
      return;
    }
  }

  chrome.runtime.sendMessage({ type: 'AI_HUB_FETCH_LIVE' }, (response) => {
    if (response?.live && Array.isArray(response.models) && response.models.length > 0) {
      offers = response.models as OfferItem[];
      isSample = false;
    } else {
      offers = FALLBACK_OFFERS;
      isSample = true;
    }
    renderOffers();
    renderFavorites();
    if (forceLive) flashRefreshButton();
  });
}

function flashRefreshButton(): void {
  const btn = document.getElementById('ai-hub-refresh-data');
  if (!btn) return;
  btn.textContent = isSample ? '✗ API unreachable' : '✓ Refreshed';
  setTimeout(() => { btn.textContent = 'Refresh Data'; }, 2000);
}

/* ── Settings ──────────────────────────────────────────────────── */

function loadSettings(): void {
  chrome.storage.local.get(
    ['aiHubAutoDetect', 'aiHubShowAlternatives', 'aiHubApiBase'],
    (result: { aiHubAutoDetect?: boolean; aiHubShowAlternatives?: boolean; aiHubApiBase?: string }) => {
      autoDetect = result.aiHubAutoDetect ?? true;
      showAlternatives = result.aiHubShowAlternatives ?? true;

      (document.getElementById('ai-hub-auto-detect') as HTMLInputElement).checked = autoDetect;
      (document.getElementById('ai-hub-show-alternatives') as HTMLInputElement).checked = showAlternatives;
      (document.getElementById('ai-hub-api-base') as HTMLInputElement).value =
        result.aiHubApiBase ?? 'http://localhost:5000';
    }
  );
}

function saveSettings(): void {
  chrome.storage.local.set({
    aiHubAutoDetect: autoDetect,
    aiHubShowAlternatives: showAlternatives,
  });
}

/* ── Favorites ─────────────────────────────────────────────────── */

function loadFavorites(): void {
  chrome.storage.local.get(['aiHubFavorites'], (result: { aiHubFavorites?: string[] }) => {
    favorites = result.aiHubFavorites ?? [];
    renderFavorites();
  });
}

function toggleFavorite(slug: string): void {
  const idx = favorites.indexOf(slug);
  if (idx >= 0) {
    favorites.splice(idx, 1);
  } else {
    favorites.push(slug);
  }
  chrome.storage.local.set({ aiHubFavorites: favorites });
  renderOffers();
  renderFavorites();
}

function isFavorite(slug: string): boolean {
  return favorites.includes(slug);
}

function renderFavorites(): void {
  const container = document.getElementById('ai-hub-favorites-list');
  if (!container) return;

  const favItems = offers.filter(o => isFavorite(o.modelSlug));
  if (favItems.length === 0) {
    container.innerHTML = '<p class="ai-hub-empty-text">No favorites yet. Click the ☆ on any model to save it.</p>';
    return;
  }
  container.innerHTML = favItems.map(o => createOfferCard(o, true)).join('');
}

/* ── Rendering ─────────────────────────────────────────────────── */

function createAvailabilityBadge(avail: string): string {
  const map: Record<string, { label: string; cls: string }> = {
    generous: { label: 'Generous', cls: 'ai-hub-badge-free' },
    limited: { label: 'Limited', cls: 'ai-hub-badge-limited' },
    none: { label: 'Paid Only', cls: 'ai-hub-badge-none' },
  };
  const b = map[avail] ?? { label: avail, cls: '' };
  return `<span class="ai-hub-badge ${b.cls}">${b.label}</span>`;
}

function createOfferCard(o: OfferItem, showStar: boolean = false): string {
  const starHtml = `<span class="ai-hub-star ${isFavorite(o.modelSlug) ? 'ai-hub-star-active' : ''}" data-slug="${o.modelSlug}">${isFavorite(o.modelSlug) ? '★' : '☆'}</span>`;
  const price = o.inputPrice > 0 || o.outputPrice > 0
    ? `<span>In: $${o.inputPrice}/1M</span><span>Out: $${o.outputPrice}/1M</span>`
    : '<span>Pricing: n/a</span>';
  return `
    <div class="ai-hub-offer-card" data-slug="${o.modelSlug}" data-provider="${o.providerSlug}">
      <div class="ai-hub-offer-header">
        <div class="ai-hub-offer-model">${o.modelName}</div>
        ${starHtml}
      </div>
      <div class="ai-hub-offer-provider">${o.providerName}</div>
      <div class="ai-hub-offer-meta">
        ${createAvailabilityBadge(o.freeTierAvailability)}
        <span class="ai-hub-context">${o.contextWindow.toLocaleString()} ctx</span>
      </div>
      <div class="ai-hub-offer-pricing">${price}</div>
      <div class="ai-hub-offer-limit">${o.freeTierLimit}${o.freeTierUnits ? ` (${o.freeTierUnits})` : ''}</div>
      <div class="ai-hub-offer-updated">Updated: ${o.lastUpdated}</div>
    </div>
  `;
}

function renderOffers(): void {
  const container = document.getElementById('ai-hub-offers-list');
  const emptyState = document.getElementById('ai-hub-empty-state');
  if (!container || !emptyState) return;

  let filtered = offers;
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(o =>
      o.modelName.toLowerCase().includes(q) ||
      o.providerName.toLowerCase().includes(q) ||
      o.modelSlug.toLowerCase().includes(q) ||
      o.providerSlug.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = renderSampleBanner();
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    container.innerHTML = renderSampleBanner() + filtered.map(o => createOfferCard(o)).join('');
    wireStars(container);
  }
}

function wireStars(container: HTMLElement): void {
  container.querySelectorAll('.ai-hub-star').forEach(star => {
    star.addEventListener('click', () => {
      const slug = (star as HTMLElement).getAttribute('data-slug');
      if (slug) toggleFavorite(slug);
    });
  });
}

/* ── Event Listeners ───────────────────────────────────────────── */

function setupEventListeners(): void {
  const searchInput = document.getElementById('ai-hub-search') as HTMLInputElement;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = (e.target as HTMLInputElement).value;
      renderOffers();
    });
  }

  document.querySelectorAll('.ai-hub-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabName = (tab as HTMLElement).dataset.tab;
      if (tabName) switchTab(tabName);
    });
  });

  document.getElementById('ai-hub-auto-detect')?.addEventListener('change', (e) => {
    autoDetect = (e.target as HTMLInputElement).checked;
    saveSettings();
  });
  document.getElementById('ai-hub-show-alternatives')?.addEventListener('change', (e) => {
    showAlternatives = (e.target as HTMLInputElement).checked;
    saveSettings();
  });
  document.getElementById('ai-hub-api-base')?.addEventListener('change', (e) => {
    const value = (e.target as HTMLInputElement).value.trim();
    if (value) {
      chrome.storage.local.set({ aiHubApiBase: value.replace(/\/+$/, '') });
    }
  });

  document.getElementById('ai-hub-clear-cache')?.addEventListener('click', () => {
    chrome.storage.local.remove(['aiHubData', 'aiHubTimestamp'], () => {
      loadOffers(true);
    });
  });

  document.getElementById('ai-hub-refresh-data')?.addEventListener('click', () => {
    loadOffers(true);
  });

  document.getElementById('ai-hub-favorites-list')?.addEventListener('click', (e) => {
    const star = (e.target as HTMLElement).closest('.ai-hub-star');
    if (star) {
      const slug = star.getAttribute('data-slug');
      if (slug) toggleFavorite(slug);
    }
  });
}

function switchTab(tabName: string): void {
  document.querySelectorAll('.ai-hub-tab').forEach(t => {
    t.classList.toggle('ai-hub-tab-active', (t as HTMLElement).dataset.tab === tabName);
  });
  document.querySelectorAll('.ai-hub-tab-content').forEach((c: HTMLElement) => {
    c.style.display = 'none';
  });
  const activeContent = document.getElementById(`ai-hub-tab-${tabName}`) as HTMLElement | null;
  if (activeContent) activeContent.style.display = 'block';
  if (tabName === 'favorites') renderFavorites();
}
