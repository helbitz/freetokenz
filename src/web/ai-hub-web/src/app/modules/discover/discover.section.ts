import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { SectionPlaceholder } from '../../shared/components/section-placeholder.component';

/** DISCOVER section — §5. Lazy-loaded. Sub-pages: free-ai, models, providers, tools, agents, rankings. */
@Component({
  selector: 'ai-discover',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="sub">
      <a routerLink="free-ai" routerLinkActive="active">Free AI</a>
      <a routerLink="models" routerLinkActive="active">Models</a>
      <a routerLink="providers" routerLinkActive="active">Providers</a>
      <a routerLink="tools" routerLinkActive="active">AI Tools</a>
      <a routerLink="agents" routerLinkActive="active">AI Agents</a>
      <a routerLink="rankings" routerLinkActive="active">Rankings</a>
    </nav>
    <router-outlet />
  `,
  styles: [`
    .sub { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 24px; }
    .sub a {
      padding: 7px 14px; border-radius: var(--ai-radius-sm); text-decoration: none;
      color: var(--ai-text-muted); background: var(--ai-surface); border: var(--ai-border); font-size: 14px;
    }
    .sub a.active { color: var(--ai-accent); background: var(--ai-accent-weak); }
  `]
})
export class DiscoverSection {}
