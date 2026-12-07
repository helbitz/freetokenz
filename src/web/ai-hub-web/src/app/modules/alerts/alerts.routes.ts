import { Routes } from '@angular/router';
import { FreeTierAlertsComponent } from './free-tier-alerts/free-tier-alerts.component';
import { ModelAlertsComponent } from './model-alerts/model-alerts.component';
import { PriceAlertsComponent } from './price-alerts/price-alerts.component';
import { WatchlistComponent } from './watchlist/watchlist.component';

export const ALERTS_ROUTES: Routes = [
  { path: '', component: FreeTierAlertsComponent, data: { title: 'Alerts', subtitle: 'Monitor free tier changes, model alerts, and price alerts.' } },
  { path: 'free-tier-alerts', component: FreeTierAlertsComponent, data: { title: 'Free Tier Alerts', subtitle: 'Alerts when free tiers change or limits are hit.' } },
  { path: 'model-alerts', component: ModelAlertsComponent, data: { title: 'Model Alerts', subtitle: 'Track specific models for price, capability, and availability changes.' } },
  { path: 'price-alerts', component: PriceAlertsComponent, data: { title: 'Price Alerts', subtitle: 'Get notified when API prices change.' } },
  { path: 'watchlist', component: WatchlistComponent, data: { title: 'Watchlist', subtitle: 'Manage your watched models, providers, and free tiers.' } },
];
