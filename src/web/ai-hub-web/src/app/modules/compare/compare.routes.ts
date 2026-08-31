import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';
import { PricingComponent } from './pricing.component';

export const COMPARE_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'Compare',
    subtitle: 'Compare pricing, free tiers, models, and hardware (§12, §34).',
    links: [
      { label: 'API Pricing', route: 'pricing' },
      { label: 'Free Tiers', route: 'free-tiers' },
      { label: 'Models', route: 'models' },
      { label: 'Hardware', route: 'hardware' },
      { label: 'Cloud vs Local', route: 'cloud-vs-local' }
    ]
  } },
  { path: 'pricing', component: PricingComponent, data: {
    title: 'Pricing Comparison', subtitle: 'Compare input/output costs across providers (§12).' } }
];
