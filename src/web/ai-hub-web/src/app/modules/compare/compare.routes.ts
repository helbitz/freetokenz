import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';
import { PricingComponent } from './pricing.component';
import { FreeTiersComponent } from './free-tiers/free-tiers.component';
import { ModelsCompareComponent } from './models-compare/models-compare.component';
import { HardwareCompareComponent } from './hardware-compare/hardware-compare.component';

export const COMPARE_ROUTES: Routes = [
  { path: '', redirectTo: 'pricing', pathMatch: 'full' },
  { path: 'pricing', component: PricingComponent, data: { title: 'Pricing', subtitle: 'Compare free tiers across providers (§7, §11).' } },
  { path: 'free-tiers', component: FreeTiersComponent, data: { title: 'Free Tiers', subtitle: 'Free tier comparison across providers (§7).' } },
  { path: 'models', component: ModelsCompareComponent, data: { title: 'Models', subtitle: 'Compare models side-by-side (§9).' } },
  { path: 'hardware', component: HardwareCompareComponent, data: { title: 'Hardware', subtitle: 'GPU and accelerator comparison for local AI (§23).' } }
];
