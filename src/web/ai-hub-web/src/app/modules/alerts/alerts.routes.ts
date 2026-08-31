import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';
import { ChangesComponent } from './changes/changes.component';

export const ALERTS_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'Alerts',
    subtitle: 'Watchlists and alerts for free tiers, models, prices (§14).',
    links: [
      { label: 'Free Tier Alerts', route: 'free-tier-alerts' },
      { label: 'Model Alerts', route: 'model-alerts' },
      { label: 'Price Alerts', route: 'price-alerts' },
      { label: 'Personal Watchlist', route: 'watchlist' }
    ]
  } },
  { path: 'changes', component: ChangesComponent, data: {
    title: 'Change Tracking',
    subtitle: 'Public free-tier change feed (§13).' } }
];
