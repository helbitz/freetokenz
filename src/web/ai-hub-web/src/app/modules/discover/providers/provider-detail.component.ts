import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface ProviderDetail {
  id: string;
  slug: string;
  name: string;
  website?: string;
  apiBaseUrl?: string;
  logoStorageKey?: string;
  freeTierSummary?: string;
  apiCompatible: boolean;
  openAiCompatible: boolean;
  reliabilityScore?: number;
  lastVerifiedUtc?: string;
  confidence?: string;
  provenance?: { confidence?: string; lastVerifiedUtc?: string; freshnessCategory?: string };
  models: { id: string; slug: string; name: string; developer?: string; parameterCountB?: number | null; contextWindow?: number | null; modalities?: string }[];
  freeOffers: { id: string; providerName: string; modelName: string; accessType: string; requestsPerDay: number | null; requestsPerMinute: number | null; inputTokensPerMonth: number | null; outputTokensPerMonth: number | null; contextWindow: number | null; toolCalling: boolean; vision: boolean; api: boolean; provenance: { lastVerifiedUtc: string | null } | null }[];
  pricingPlans: { id: string; modelName: string; providerName: string; inputCostPerM: number | null; outputCostPerM: number | null; cachedInputCostPerM: number | null; batchCostPerM: number | null; hasFreeTier: boolean; contextWindow: number | null }[];
  recentChanges: { id: string; changeType: string; modelName: string | null; providerName: string | null; occurredAtUtc: string; oldValue: string | null; newValue: string | null; confidence: string | null; manuallyVerified: boolean; sourceUrl: string | null }[];
}

@Component({
  selector: 'ai-provider-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <a routerLink="/discover/providers" class="back">&larr; Back to providers</a>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div *ngIf="data() as p">
      <header class="header">
        <h2>{{ p.name }}</h2>
        <p class="meta" *ngIf="p.freeTierSummary">{{ p.freeTierSummary }}</p>
        <span class="badges">
          <ai-status-badge [kind]="p.apiCompatible ? 'free' : 'limited'" [label]="p.apiCompatible ? 'API' : 'Limited'"></ai-status-badge>
          <ai-status-badge kind="info" label="OpenAI compat" *ngIf="p.openAiCompatible"></ai-status-badge>
          <span class="reliability" *ngIf="p.reliabilityScore">Reliability {{ p.reliabilityScore }}</span>
        </span>
        <ai-freshness-badge [lastVerified]="p.provenance?.lastVerifiedUtc"></ai-freshness-badge>
        <a *ngIf="p.website" [href]="p.website" target="_blank" rel="noreferrer" class="website">Website</a>
      </header>

      <!-- What can I use here for free? (§11) -->
      <section *ngIf="p.freeOffers.length > 0" class="free-offers">
        <h3>What can I use here for free?</h3>
        <div class="fo-grid">
          <a *ngFor="let fo of p.freeOffers" class="fo-card" [routerLink]="['/discover/free-ai', fo.id]">
            <span class="fo-model">{{ fo.modelName }}</span>
            <span class="fo-access">{{ fo.accessType }}</span>
            <span class="fo-limits">
              {{ fo.requestsPerDay ? (fo.requestsPerDay + ' req/day') : 'Unlimited' }}
              <span *ngIf="fo.requestsPerMinute"> · {{ fo.requestsPerMinute }} req/min</span>
            </span>
            <span class="fo-badges">
              <span class="badge" *ngIf="fo.api">API</span>
              <span class="badge" *ngIf="fo.toolCalling">Tools</span>
              <span class="badge" *ngIf="fo.vision">Vision</span>
            </span>
          </a>
        </div>
      </section>

      <!-- Pricing plans (§11) -->
      <section *ngIf="p.pricingPlans.length > 0" class="pricing">
        <h3>Pricing</h3>
        <table class="pricing-table">
          <thead><tr><th>Model</th><th>Input/1M</th><th>Output/1M</th><th>Free tier</th></tr></thead>
          <tbody>
            <tr *ngFor="let pp of p.pricingPlans">
              <td>{{ pp.modelName }}</td>
              <td>$ {{ pp.inputCostPerM ?? '?' }}</td>
              <td>$ {{ pp.outputCostPerM ?? '?' }}</td>
              <td>{{ pp.hasFreeTier ? 'Yes' : 'No' }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Models offered -->
      <section *ngIf="p.models.length > 0" class="models">
        <h3>Models</h3>
        <div class="grid">
          <a *ngFor="let m of p.models" class="card" [routerLink]="['/discover/models', m.slug]">
            <span class="name">{{ m.name }}</span>
            <span class="meta">{{ m.developer }} · {{ m.parameterCountB ? (m.parameterCountB + 'B') : '—' }}</span>
          </a>
        </div>
      </section>

      <!-- Change history (§11) -->
      <section *ngIf="p.recentChanges.length > 0" class="changes">
        <h3>Change History</h3>
        <ul class="feed">
          <li *ngFor="let c of p.recentChanges" class="event">
            <span class="type" [class.increase]="c.changeType.includes('Increased')" [class.decrease]="c.changeType.includes('Decreased')">
              {{ c.changeType.replace('FreeTier', ' ').replace('Price', 'Price ') }}
            </span>
            <span class="model" *ngIf="c.modelName">{{ c.modelName }}</span>
            <span class="date">{{ c.occurredAtUtc | date:'shortDate' }}</span>
          </li>
        </ul>
      </section>
    </div>
  `,
  styles: [`
    .back { display: inline-block; margin-bottom: 12px; color: var(--ai-accent); text-decoration: none; }
    .header { margin-bottom: 20px; }
    .header h2 { margin: 0 0 4px; }
    .meta { color: var(--ai-text-muted); font-size: 14px; margin: 0 0 8px; }
    .badges { display: flex; gap: 6px; align-items: center; margin-bottom: 8px; }
    .reliability { padding: 2px 10px; border-radius: 999px; font-size: 12px; background: var(--ai-surface); border: var(--ai-border); }
    .website { color: var(--ai-accent); font-size: 13px; }
    section { margin-top: 24px; }
    section h3 { font-size: 16px; font-weight: 600; margin: 0 0 12px; }
    .fo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .fo-card { display: flex; flex-direction: column; gap: 4px; padding: 14px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); text-decoration: none; color: inherit; }
    .fo-card:hover { border-color: var(--ai-accent); }
    .fo-model { font-weight: 600; font-size: 14px; }
    .fo-access { font-size: 12px; color: var(--ai-text-muted); text-transform: capitalize; }
    .fo-limits { font-size: 13px; }
    .fo-badges { display: flex; gap: 4px; margin-top: auto; }
    .badge { font-size: 10px; padding: 2px 8px; border-radius: 999px; background: var(--ai-accent-weak); color: var(--ai-accent); }
    .pricing-table { width: 100%; border-collapse: collapse; }
    .pricing-table th, .pricing-table td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--ai-border); font-size: 13px; }
    .pricing-table th { color: var(--ai-text-muted); font-weight: 600; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .card { display: flex; flex-direction: column; gap: 4px; padding: 14px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); text-decoration: none; color: inherit; }
    .card:hover { border-color: var(--ai-accent); }
    .name { font-weight: 600; font-size: 14px; }
    .meta { font-size: 12px; color: var(--ai-text-muted); }
    .feed { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .event { display: flex; gap: 12px; align-items: center; padding: 10px 14px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-sm); font-size: 13px; }
    .event .type { font-weight: 600; }
    .event .type.increase { color: var(--ai-free); }
    .event .type.decrease { color: var(--ai-removed); }
    .event .model { font-weight: 500; }
    .event .date { color: var(--ai-text-muted); margin-left: auto; }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class ProviderDetailComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  data = signal<ProviderDetail | null>(null);
  loading = signal(true);
  error = signal('');

  constructor() {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    if (!slug) { this.error.set('Missing slug'); this.loading.set(false); return; }
    this.http.get<{ success: boolean; data?: ProviderDetail | null }>(`/api/providers/${slug}`).subscribe({
      next: (res) => { this.data.set(res.data ?? null); this.loading.set(false); },
      error: (e) => { this.error.set(e.message ?? 'Failed to load'); this.loading.set(false); }
    });
  }
}