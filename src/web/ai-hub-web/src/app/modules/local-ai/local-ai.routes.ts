import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';

export const LOCAL_AI_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'Local AI',
    subtitle: 'Run models on your own hardware (§15).',
    links: [
      { label: 'Models', route: 'models' },
      { label: 'Hardware Calculator', route: 'hardware-calculator' },
      { label: 'VRAM/RAM Calculator', route: 'vram-calculator' },
      { label: 'Compatibility', route: 'compatibility' },
      { label: 'Benchmarks', route: 'benchmarks' },
      { label: 'Runners', route: 'runners' },
      { label: 'Guides', route: 'guides' },
      { label: 'Can I Run It?', route: 'can-i-run-it' }
    ]
  } }
];
