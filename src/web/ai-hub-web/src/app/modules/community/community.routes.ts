import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';

export const COMMUNITY_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'Community',
    subtitle: 'Discussions, benchmarks, reviews, show & tell (§29, §30).',
    links: [
      { label: 'Discussions', route: 'discussions' },
      { label: 'Benchmarks', route: 'benchmarks' },
      { label: 'Reviews', route: 'reviews' },
      { label: 'Show & Tell', route: 'show-and-tell' },
      { label: 'Help', route: 'help' }
    ]
  } }
];
