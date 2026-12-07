import { Routes } from '@angular/router';
import { TutorialsComponent } from './tutorials/tutorials.component';
import { GuidesComponent } from './guides/guides.component';
import { WikiComponent } from './wiki/wiki.component';
import { GlossaryComponent } from './glossary/glossary.component';
import { TroubleshootingComponent } from './troubleshooting/troubleshooting.component';

export const LEARN_ROUTES: Routes = [
  { path: '', redirectTo: 'tutorials', pathMatch: 'full' },
  { path: 'tutorials', component: TutorialsComponent, data: { title: 'Tutorials', subtitle: 'Step-by-step guides (§27).' } },
  { path: 'guides', component: GuidesComponent, data: { title: 'Guides', subtitle: 'Deep-dive references (§27).' } },
  { path: 'model-wiki', component: WikiComponent, data: { title: 'Model Wiki', subtitle: 'Reference encyclopedia for models (§28).' } },
  { path: 'glossary', component: GlossaryComponent, data: { title: 'Glossary', subtitle: 'AI and LLM terminology explained (§28).' } },
  { path: 'troubleshooting', component: TroubleshootingComponent, data: { title: 'Troubleshooting', subtitle: 'Common issues and fixes (§27).' } }
];
