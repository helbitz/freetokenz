// Environment Configuration (Static Demo)
//
// Used by the `demo` build configuration and deployed to GitHub Pages. There is
// no server-side runtime on Pages, so every API call is answered by the in-app
// demo interceptor with a snapshot of the seeded database (5 models, 5
// providers, 3 free offers) plus authored community content.
export const environment = {
  production: false,
  demo: true,
  apiBase: '',
  apiOrigin: ''
};
