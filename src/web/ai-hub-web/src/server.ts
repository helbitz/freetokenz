import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * /api/* relay to the .NET backend.
 *
 * Without this, same-origin relative API calls (production environment has
 * apiBase '') hit the Angular router, which re-renders the app — recursive
 * SSR render storms and prerender timeouts. If /api/* has no backend to talk
 * to, upstream failures must resolve fast (502) so pages degrade gracefully.
 *
 * Set API_PROXY_URL at deploy time, e.g. http://api:80 (docker network) or
 * http://localhost:5000. WebSockets (/hubs/*) cannot be relayed here — put
 * nginx/traefik in front for SignalR, or point environment.apiOrigin at the
 * API origin and allow its origin in the backend CORS policy.
 */
const API_PROXY_URL = process.env['API_PROXY_URL'] ?? 'http://localhost:5000';
const HOP_BY_HOP = new Set([
  'host', 'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization',
  'te', 'trailers', 'transfer-encoding', 'upgrade', 'content-length',
]);

app.use('/api', async (req, res) => {
  const target = new URL(req.originalUrl, API_PROXY_URL).href;
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value && !HOP_BY_HOP.has(key.toLowerCase())) {
        headers.set(key, Array.isArray(value) ? value.join(', ') : value);
      }
    }
    const method = (req.method ?? 'GET').toUpperCase();
    const upstream = await fetch(target, {
      method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? undefined : req,
      duplex: 'half',
    } as RequestInit & { duplex?: string });

    res.status(upstream.status);
    upstream.headers.forEach((value, key) => {
      if (!HOP_BY_HOP.has(key.toLowerCase()) && key.toLowerCase() !== 'content-encoding') {
        res.setHeader(key, value);
      }
    });
    if (upstream.body) {
      for await (const chunk of upstream.body as any as AsyncIterable<Uint8Array>) {
        res.write(chunk);
      }
    }
    res.end();
  } catch {
    // Upstream unreachable — fail fast, never fall through to the Angular router.
    if (!res.headersSent) {
      res.status(502).json({ success: false, errorCode: 'UPSTREAM_UNREACHABLE', message: 'API backend unreachable' });
    }
    res.end();
  }
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
