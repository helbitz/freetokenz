import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';

export const NEWS_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'News',
    subtitle: 'Specialized AI news — model releases, pricing, local AI (§26).',
    links: [
      { label: 'Model Releases', route: 'releases' },
      { label: 'Provider Changes', route: 'provider-changes' },
      { label: 'Local AI', route: 'local-ai' },
      { label: 'Tools', route: 'tools' },
      { label: 'Industry', route: 'industry' }
    ]
  } }
];
