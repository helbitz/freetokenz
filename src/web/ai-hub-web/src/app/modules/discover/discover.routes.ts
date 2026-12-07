import { Routes } from '@angular/router';
import { DiscoverSection } from './discover.section';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';
import { ProvidersComponent } from './providers/providers.component';
import { ProviderDetailComponent } from './providers/provider-detail.component';
import { ModelsComponent } from './models/models.component';
import { ModelDetailComponent } from './models/model-detail.component';
import { FreeAiComponent } from './free-ai/free-ai.component';
import { FreeAiDetailComponent } from './free-ai/free-ai-detail.component';
import { ToolsComponent } from './tools/tools.component';
import { AgentsComponent } from './agents/agents.component';
import { RankingsComponent } from './rankings/rankings.component';

export const DISCOVER_ROUTES: Routes = [
  {
    path: '',
    component: DiscoverSection,
    children: [
      { path: '', component: SectionPlaceholder, data: {
        title: 'Discover',
        subtitle: 'Browse free AI, models, providers, tools, and agents.',
        links: [
          { label: 'Free AI', route: 'free-ai' },
          { label: 'Models', route: 'models' },
          { label: 'Providers', route: 'providers' },
          { label: 'AI Tools', route: 'tools' },
          { label: 'AI Agents', route: 'agents' },
          { label: 'Rankings', route: 'rankings' }
        ]
      } },
      { path: 'free-ai', component: FreeAiComponent, data: {
        title: 'Free AI',
        subtitle: 'Cloud AI models accessible at no monetary cost. Primary feature (§7).',
        links: [
          { label: 'Coding', route: 'free-ai/coding' },
          { label: 'Reasoning', route: 'free-ai/reasoning' },
          { label: 'Vision', route: 'free-ai/vision' }
        ]
      } },
      { path: 'models', component: ModelsComponent, data: {
        title: 'Models', subtitle: 'Normalized model database (§9).' } },
      { path: 'providers', component: ProvidersComponent, data: {
        title: 'Providers', subtitle: 'Provider profiles + free tier (§11).' } },
      { path: 'providers/:slug', component: ProviderDetailComponent, data: {
        title: 'Provider', subtitle: 'Provider detail (§11).' } },
      { path: 'models/:slug', component: ModelDetailComponent, data: {
        title: 'Model', subtitle: 'Model detail (§9).' } },
      { path: 'free-ai/:id', component: FreeAiDetailComponent, data: {
        title: 'Free AI Detail', subtitle: 'Free offer detail (§7).' } },
      { path: 'tools', component: ToolsComponent, data: {
        title: 'AI Tools', subtitle: 'AI software directory (§20).' } },
      { path: 'agents', component: AgentsComponent, data: {
        title: 'AI Agents', subtitle: 'Agent directory (§21).' } },
      { path: 'rankings', component: RankingsComponent, data: {
        title: 'Rankings', subtitle: 'Transparent dynamic rankings (§35).' } }
    ]
  }
];