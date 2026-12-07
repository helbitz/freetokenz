// Static-demo API interceptor.
//
// GitHub Pages cannot host the .NET API, so the `demo` build replaces every
// HttpClient call with a realistic response. The bulk of the data is a snapshot
// of the locally seeded database (5 models, 5 providers, 3 free offers), while
// community features get authored demo content. Requests never leave the
// browser (except for Angular assets).
import { HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { delay, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DEMO_API_DATA } from './demo-api-data';

const DEMO_USER = {
  id: 'demo-user',
  email: 'demo@freetokenz.dev',
  displayName: 'Demo Visitor',
  reputationLevel: 'Contributor',
  reputationScore: 42,
  isAdmin: false,
};

const DISCUSSIONS = [
  {
    name: 'Getting Started',
    threads: [
      { id: 'th-1', title: 'Best free models for coding in 2026?', author: 'maya_dev', category: 'Getting Started', replies: 18, lastActivity: '2h ago', tags: ['coding', 'free'] },
      { id: 'th-2', title: 'How do you compare context windows across providers?', author: 'context_nerd', category: 'Getting Started', replies: 9, lastActivity: '5h ago', tags: ['context', 'comparison'] },
    ],
  },
  {
    name: 'Local AI',
    threads: [
      { id: 'th-3', title: 'Ollama vs llama.cpp for a 70B model on one GPU', author: 'local_runner', category: 'Local AI', replies: 24, lastActivity: '1h ago', tags: ['ollama', 'llama.cpp', 'vram'] },
      { id: 'th-4', title: 'Cheapest hardware for 8B models at 30 tok/s?', author: 'gpu_hunter', category: 'Local AI', replies: 12, lastActivity: '3h ago', tags: ['hardware', 'performance'] },
    ],
  },
  {
    name: 'Model Comparisons',
    threads: [
      { id: 'th-5', title: 'GPT-4o mini vs Claude 3 Haiku: real-world latency', author: 'benchmarker', category: 'Model Comparisons', replies: 31, lastActivity: '45m ago', tags: ['benchmarks', 'latency'] },
      { id: 'th-6', title: 'Gemini 1.5 Flash free tier — is 15 req/day enough?', author: 'gemini_user', category: 'Model Comparisons', replies: 7, lastActivity: '6h ago', tags: ['gemini', 'free-tier'] },
    ],
  },
];

const RANKINGS = [
  {
    name: 'Free Value Score',
    explanation: 'Price per token weighted against free-tier generosity and context window.',
    items: [
      { id: 'rank-value-1', name: 'Gemini 1.5 Flash', description: 'Best free-tier value with a 1M context window.', refreshInterval: 'Daily', metric: 'Free Value 96/100', link: '/discover/models/gemini-flash', open: false, active: true },
      { id: 'rank-value-2', name: 'GPT-4o mini', description: 'Strong all-rounder with 15 free requests per day.', refreshInterval: 'Daily', metric: 'Free Value 91/100', link: '/discover/models/gpt-4o-mini', open: false, active: true },
      { id: 'rank-value-3', name: 'Claude 3 Haiku', description: 'Fast and generous free tier for coding and analysis.', refreshInterval: 'Daily', metric: 'Free Value 88/100', link: '/discover/models/claude-3-haiku', open: false, active: true },
    ],
  },
  {
    name: 'Quality Score',
    explanation: 'Capability, reasoning and coding performance normalized across public evals.',
    items: [
      { id: 'rank-quality-1', name: 'Gemini 1.5 Flash', description: 'Broad multimodal capability and long-context reasoning.', refreshInterval: 'Weekly', metric: 'Quality 89/100', link: '/discover/models/gemini-flash', open: false, active: true },
      { id: 'rank-quality-2', name: 'Claude 3 Haiku', description: 'Reliable instructions and strong code generation.', refreshInterval: 'Weekly', metric: 'Quality 86/100', link: '/discover/models/claude-3-haiku', open: false, active: true },
      { id: 'rank-quality-3', name: 'GPT-4o mini', description: 'Competitive quality with excellent tool-calling.', refreshInterval: 'Weekly', metric: 'Quality 84/100', link: '/discover/models/gpt-4o-mini', open: false, active: true },
    ],
  },
  {
    name: 'Local Inference',
    explanation: 'Runtime maturity, hardware compatibility and throughput for self-hosted models.',
    items: [
      { id: 'rank-local-1', name: 'Ollama', description: 'Easiest cross-platform runtime with a huge model library.', refreshInterval: 'Weekly', metric: 'Runtime score 94/100', link: '/local-ai/runtimes', open: false, active: true },
      { id: 'rank-local-2', name: 'llama.cpp', description: 'Every quantization and platform in one lightweight engine.', refreshInterval: 'Weekly', metric: 'Runtime score 92/100', link: '/local-ai/runtimes', open: false, active: true },
      { id: 'rank-local-3', name: 'vLLM', description: 'Highest throughput for GPU servers and multi-GPU setups.', refreshInterval: 'Weekly', metric: 'Runtime score 90/100', link: '/local-ai/runtimes', open: false, active: true },
    ],
  },
];

type Params = URLSearchParams;

function apiEnvelope(data: unknown, extra: Record<string, unknown> = {}) {
  return {
    success: true,
    data,
    error: null,
    pagination: null,
    generatedAtUtc: new Date().toISOString(),
    ...extra,
  };
}

function response(body: unknown, status = 200) {
  return of(new HttpResponse({ status, body })).pipe(delay(60));
}

function parseUrl(req: HttpRequest<unknown>): { path: string; params: Params } | null {
  try {
    const url = new URL(req.url, 'http://demo.local');
    if (!url.pathname.startsWith('/api/')) return null;
    return { path: url.pathname.replace(/\/+$/, ''), params: url.searchParams };
  } catch {
    return null;
  }
}

const MODEL_ROWS = DEMO_API_DATA.modelsList.data.items as any[];

function modelList(params: Params) {
  const q = (params.get('query') ?? '').toLowerCase().trim();
  const filtered = q
    ? MODEL_ROWS.filter((m) =>
        [m.name, m.slug, m.developer, m.modalities]
          .filter(Boolean)
          .some((value: string) => value.toLowerCase().includes(q)))
    : MODEL_ROWS;
  return apiEnvelope({
    items: filtered,
    total: filtered.length,
    page: 1,
    pageSize: filtered.length || 20,
    totalPages: filtered.length > 0 ? 1 : 0,
  });
}

function providerList(params: Params) {
  const rows = DEMO_API_DATA.providersList.data.items as any[];
  const q = (params.get('q') ?? '').toLowerCase().trim();
  const filtered = q
    ? rows.filter((p) => [p.name, p.slug].filter(Boolean).some((v: string) => v.toLowerCase().includes(q)))
    : rows;
  return apiEnvelope({
    items: filtered,
    total: filtered.length,
    page: 1,
    pageSize: filtered.length || 20,
    totalPages: filtered.length > 0 ? 1 : 0,
  });
}

const PROVIDER_SLUGS: Record<string, string> = {
  openai: 'openai',
  anthropic: 'anthropic',
  google: 'google',
  'google deepmind': 'google',
};

function freeOfferList(params: Params) {
  const rows = DEMO_API_DATA.freeOffersList.data.items as any[];
  const q = (params.get('query') ?? '').toLowerCase().trim();
  const provider = (params.get('provider') ?? '').toLowerCase().trim();
  const modelType = (params.get('modelType') ?? '').toLowerCase().trim();
  const accessType = (params.get('accessType') ?? '').trim();
  const filtered = rows.filter((o) => {
    if (q && !`${o.modelName} ${o.providerName}`.toLowerCase().includes(q)) return false;
    if (provider && PROVIDER_SLUGS[o.providerName.toLowerCase()] !== provider) return false;
    if (modelType && modelType !== 'all' && !o.modelName.toLowerCase().includes(modelType)) return false;
    if (accessType && accessType !== 'All' && o.accessType !== accessType) return false;
    return true;
  });
  return apiEnvelope({
    items: filtered,
    total: filtered.length,
    page: 1,
    pageSize: filtered.length || 20,
    totalPages: filtered.length > 0 ? 1 : 0,
  });
}

function pricingRows(params: Params) {
  const rows = (DEMO_API_DATA.pricing.data.items as any[]) ?? [];
  const q = (params.get('model') ?? '').toLowerCase().trim();
  const filtered = q ? rows.filter((p) => `${p.modelName} ${p.providerName}`.toLowerCase().includes(q)) : rows;
  return apiEnvelope({
    items: filtered,
    total: filtered.length,
    page: 1,
    pageSize: filtered.length || 20,
    totalPages: filtered.length > 0 ? 1 : 0,
  });
}

function changeRows(params: Params) {
  const rows = (DEMO_API_DATA.changes.data.items as any[]) ?? [];
  const q = (params.get('query') ?? '').toLowerCase().trim();
  const filtered = q
    ? rows.filter((c) => `${c.changeType} ${c.modelName ?? ''} ${c.providerName ?? ''}`.toLowerCase().includes(q))
    : rows;
  return apiEnvelope({
    items: filtered,
    total: filtered.length,
    page: 1,
    pageSize: filtered.length || 20,
    totalPages: filtered.length > 0 ? 1 : 0,
  });
}

function newsList(params: Params) {
  const rows = (DEMO_API_DATA.newsList.data as any[]) ?? [];
  const category = (params.get('category') ?? '').trim();
  const filtered = category ? rows.filter((n) => n.category === category) : rows;
  return apiEnvelope(filtered, {
    pagination: { page: 1, pageSize: filtered.length, totalItems: filtered.length, totalPages: 1 },
  });
}

function searchResults(params: Params) {
  const q = (params.get('query') ?? '').toLowerCase().trim();
  const minContext = Number(params.get('minContext') ?? 0);
  const hasApi = params.get('hasApi') === 'true';
  const rows = MODEL_ROWS.filter((m) => {
    if (q && !`${m.name} ${m.slug} ${m.developer ?? ''} ${m.modalities ?? ''}`.toLowerCase().includes(q)) return false;
    if (minContext && (m.contextWindow ?? 0) < minContext) return false;
    if (hasApi) {
      const offers = (DEMO_API_DATA.modelDetails as any)[m.slug]?.data?.providerOffers ?? [];
      if (!offers.some((po: any) => po.apiCompatible)) return false;
    }
    return true;
  });
  return apiEnvelope({
    items: rows.map((m) => ({
      modelId: m.id,
      modelSlug: m.slug,
      modelName: m.name,
      modelDeveloper: m.developer,
      modelModalities: m.modalities,
      modelContextWindow: m.contextWindow,
      modelParametersB: m.parameterCountB,
      lastVerifiedUtc: m.provenance?.lastVerifiedUtc ?? null,
    })),
    total: rows.length,
    page: 1,
    pageSize: 20,
    totalPages: rows.length > 0 ? 1 : 0,
  });
}

function recommendationRows() {
  return MODEL_ROWS.map((m, index) => ({
    id: m.id,
    title: m.name,
    description: `${m.name} is a strong fit for coding, analysis and general tasks.`,
    modelSlug: m.slug,
    providerSlug: m.developer?.toLowerCase().replace(/\s+/g, '-') ?? null,
    runtimeSlug: null,
    quantization: null,
    reasoning: `Popular model with ${m.contextWindow ?? 'an unknown'} token context window.`,
    score: 0.94 - index * 0.06,
    recommendationType: index === 0 ? 'BestMatch' : 'Alternative',
    parametersB: m.parameterCountB,
    contextWindow: m.contextWindow,
  }));
}

export const demoApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.demo) return next(req);

  const parsed = parseUrl(req);
  if (!parsed) return next(req);

  const { path, params } = parsed;

  // ---- Auth -------------------------------------------------------------
  if (path === '/api/auth/me') return response(apiEnvelope(null));
  if (path === '/api/auth/login' || path === '/api/auth/register') return response(apiEnvelope(DEMO_USER));
  if (path === '/api/auth/logout') return response(apiEnvelope(null));

  // ---- Core discovery ---------------------------------------------------
  if (path === '/api/home') return response(DEMO_API_DATA.home);
  if (path === '/api/models') return response(modelList(params));
  if (path.startsWith('/api/models/')) {
    const slug = decodeURIComponent(path.slice('/api/models/'.length));
    return response(DEMO_API_DATA.modelDetails[slug] ?? apiEnvelope(null));
  }
  if (path === '/api/providers') return response(providerList(params));
  if (path.startsWith('/api/providers/')) {
    const slug = decodeURIComponent(path.slice('/api/providers/'.length));
    return response(DEMO_API_DATA.providerDetails[slug] ?? apiEnvelope(null));
  }
  if (path === '/api/free-offers') return response(freeOfferList(params));
  if (path.startsWith('/api/free-offers/')) {
    const id = decodeURIComponent(path.slice('/api/free-offers/'.length));
    return response((DEMO_API_DATA.freeOfferDetails as any)[id] ?? apiEnvelope(null));
  }
  if (path === '/api/pricing') return response(pricingRows(params));
  if (path === '/api/pricing/estimate') return response(DEMO_API_DATA.pricingEstimate);
  if (path === '/api/changes') return response(changeRows(params));
  if (path === '/api/news') return response(newsList(params));
  if (path.startsWith('/api/news/')) {
    const slug = decodeURIComponent(path.slice('/api/news/'.length));
    return response((DEMO_API_DATA.newsDetails as any)[slug] ?? apiEnvelope(null));
  }
  if (path === '/api/search') return response(searchResults(params));
  if (path === '/api/recommendations') return response(apiEnvelope(recommendationRows()));
  if (path === '/api/calculators/can-run') {
    const available = Number(params.get('availableVramGb') ?? 12);
    const required = Number(params.get('requiredVramGb') ?? 8);
    const numGpus = Number(params.get('numGpus') ?? 1);
    const total = available * numGpus;
    const canRun = total >= required;
    return response(apiEnvelope({
      canRun,
      label: canRun ? (total - required > required * 0.75 ? 'Good fit' : 'Tight fit') : 'Not enough VRAM',
      requiredVramGb: Math.round(required * 10) / 10,
      availableVramGb: available,
      totalAvailableVramGb: total,
      safetyMarginPercent: total > 0 ? Math.round(((total - required) / total) * 100) : 0,
      confidence: 'Estimated',
    }));
  }

  // ---- Hardware / runtimes ----------------------------------------------
  if (path === '/api/hardware') return response(DEMO_API_DATA.hardware);
  if (path === '/api/hardware/best-under-500') return response(DEMO_API_DATA.hardwareBestUnder500);
  if (path === '/api/hardware/profiles') {
    return response(req.method === 'GET' ? apiEnvelope([]) : apiEnvelope(null));
  }
  if (path.startsWith('/api/hardware/profiles/')) {
    return response(apiEnvelope(null));
  }
  if (path === '/api/runtimes') return response(DEMO_API_DATA.runtimes);

  // ---- Trust / docs -----------------------------------------------------
  if (path === '/api/trust/methodology') return response(DEMO_API_DATA.trust);
  if (path === '/api/docs/public-api') return response(DEMO_API_DATA.docs);

  // ---- Community --------------------------------------------------------
  if (path === '/api/community/reviews') {
    return response(req.method === 'GET' ? [] : apiEnvelope({ id: 'demo-review', status: 'submitted' }));
  }
  if (path === '/api/community/benchmarks') {
    return response(req.method === 'GET' ? [] : apiEnvelope({ id: 'demo-benchmark', status: 'submitted' }));
  }
  if (path === '/api/community/forum/categories') {
    return response(req.method === 'GET' ? [] : apiEnvelope(null));
  }
  if (path === '/api/discussions') return response(apiEnvelope(DISCUSSIONS));
  if (path === '/api/rankings') return response(apiEnvelope(RANKINGS));

  // ---- Admin / keys / notifications ------------------------------------
  if (path === '/api/admin/tutorials') return response(apiEnvelope([]));
  if (path === '/api/data-quality/summary') return response(DEMO_API_DATA.dataQuality);
  if (path === '/api/keys' && req.method === 'POST') {
    return response(apiEnvelope({ id: 'demo-key', key: 'ftz_demo_key_0000000000000000', createdAtUtc: new Date().toISOString() }));
  }
  if (path.startsWith('/api/notifications')) {
    return response(req.method === 'GET' ? apiEnvelope([]) : apiEnvelope(null));
  }

  // Unknown endpoints: keep the SPA usable instead of surfacing 404s that make
  // pages look broken. Empty arrays are the safe default for list pages.
  return response(apiEnvelope(req.method === 'GET' ? [] : null));
};
