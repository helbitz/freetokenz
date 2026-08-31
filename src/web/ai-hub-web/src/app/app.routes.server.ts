import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Prerender config (IDEA §48, §49). Marketing + content pages are statically
 * prerendered at build time for SEO. Dynamic sections use SSR/on-demand.
 * As Phase 1-4 populate data, add per-slug routes here (e.g. /models/:slug).
 */
export const serverRoutes: ServerRoute[] = [
  // Prerendered (SEO-critical, low-churn)
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'discover', renderMode: RenderMode.Prerender },
  { path: 'compare', renderMode: RenderMode.Prerender },
  { path: 'local-ai', renderMode: RenderMode.Prerender },
  { path: 'learn', renderMode: RenderMode.Prerender },
  { path: 'news', renderMode: RenderMode.Prerender },
  { path: 'community', renderMode: RenderMode.Prerender },
  { path: 'alerts', renderMode: RenderMode.Prerender },

  // Catch-all: server-render on demand
  { path: '**', renderMode: RenderMode.Server }
];
