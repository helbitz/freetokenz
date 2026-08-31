import { Routes } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';

export const LEARN_ROUTES: Routes = [
  { path: '', component: SectionPlaceholder, data: {
    title: 'Learn',
    subtitle: 'Tutorials, guides, model wiki, glossary (§27, §28).',
    links: [
      { label: 'Tutorials', route: 'tutorials' },
      { label: 'Guides', route: 'guides' },
      { label: 'Model Wiki', route: 'model-wiki' },
      { label: 'Glossary', route: 'glossary' },
      { label: 'Troubleshooting', route: 'troubleshooting' }
    ]
  } }
];
