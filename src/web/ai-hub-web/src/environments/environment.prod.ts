export const environment = {
  production: true,
  demo: false,
  // Production assumes the Angular SSR host reverse-proxies /api/* and /hubs/*
  // to the .NET API (same-origin), so relative URLs work and CORS is moot.
  // Override at deploy time if the API lives on another host.
  apiBase: '',
  apiOrigin: ''
};
