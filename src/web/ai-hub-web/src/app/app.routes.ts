import { Routes } from '@angular/router';
import { Shell } from './shell/shell';
import { Home } from './home/home';
import { SearchComponent } from './search/search.component';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', component: Home },
      { path: 'search', component: SearchComponent },
      { path: 'discover', loadChildren: () => import('./modules/discover/discover.routes').then(m => m.DISCOVER_ROUTES) },
      { path: 'compare', loadChildren: () => import('./modules/compare/compare.routes').then(m => m.COMPARE_ROUTES) },
      { path: 'local-ai', loadChildren: () => import('./modules/local-ai/local-ai.routes').then(m => m.LOCAL_AI_ROUTES) },
      { path: 'learn', loadChildren: () => import('./modules/learn/learn.routes').then(m => m.LEARN_ROUTES) },
      { path: 'news', loadChildren: () => import('./modules/news/news.routes').then(m => m.NEWS_ROUTES) },
      { path: 'community', loadChildren: () => import('./modules/community/community.routes').then(m => m.COMMUNITY_ROUTES) },
      { path: 'alerts', loadChildren: () => import('./modules/alerts/alerts.routes').then(m => m.ALERTS_ROUTES) },
      { path: 'trust', loadComponent: () => import('./modules/trust/trust.component').then(m => m.TrustComponent) },
      { path: 'auth', loadChildren: () => import('./modules/auth/auth.routes').then(m => m.authRoutes) },
      { path: 'admin', loadChildren: () => import('./modules/admin/admin.routes').then(m => m.adminRoutes) }
    ]
  },
  { path: 'docs', loadChildren: () => import('./modules/docs/docs.routes').then(m => m.DOCS_ROUTES) },
  { path: '**', redirectTo: '' }
];
