export const environment = {
  production: false,
  // Static demo builds use the in-app mock API interceptor instead of the
  // real .NET backend (GitHub Pages has no server-side runtime).
  demo: false,
  // .NET Web API base URL WITHOUT the /api suffix — callers pass full
  // '/api/...' paths and apiBaseInterceptor prepends this origin. Including
  // '/api' here produced doubled '/api/api/...' requests (all pages empty).
  apiBase: 'http://localhost:5000',
  // Origin used for non-HttpClient clients (SignalR), which take absolute URLs.
  apiOrigin: 'http://localhost:5000'
};
