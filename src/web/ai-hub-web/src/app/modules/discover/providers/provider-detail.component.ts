import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

export interface ProviderDetail {
  id: string;
  slug: string;
  name: string;
  website?: string;
  apiBaseUrl?: string;
  freeTierSummary?: string;
  apiCompatible: boolean;
  openAiCompatible: boolean;
  reliabilityScore?: number;
  models?: { id: string; slug: string; name: string; modalities?: string }[];
  provenance?: { confidence?: string; lastVerifiedUtc?: string; freshnessCategory?: string };
}

@Component({
  selector: 'ai-provider-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <a routerLink="/discover/providers" class="back">&larr; Back to providers</a>
    @if (loading()) { <p class="muted">Loading…</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }
    @if (data()) {
      <h2>{{ data()!.name }}</h2>
      <p *ngIf="data()!.freeTierSummary" class="tier">{{ data()!.freeTierSummary }}</p>
      <div class="badges">
        <ai-status-badge [kind]="data()!.apiCompatible ? 'free' : 'limited'" [label]="data()!.apiCompatible ? 'API' : 'Limited'"></ai-status-badge>
        @if (data()!.openAiCompatible) {
          <ai-status-badge kind="info" label="OpenAI compat"></ai-status-badge>
        }
        @if (data()!.reliabilityScore) {
          <span class="reliability">Reliability {{ data()!.reliabilityScore }}</span>
        }
      </div>
      <ai-freshness-badge [lastVerified]="data()!.provenance?.lastVerifiedUtc"></ai-freshness-badge>
      @if (data()!.website) { <a [href]="data()!.website" target="_blank" rel="noreferrer">Website</a> }
      @if (data()!.models?.length) {
        <h3>Models</h3>
        <ul class="grid">
          @for (m of data()!.models; track m.id) {
            <li class="card"><a [routerLink]="['/discover', 'models', m.slug]">{{ m.name }}</a></li>
          }
        </ul>
      }
    }
  `,
  styles: [`
    .back { display: inline-block; margin-bottom: 12px; color: var(--ai-accent); text-decoration: none; }
    .badges { display: flex; gap: 6px; margin: 8px 0; }
    .reliability { padding: 2px 10px; border-radius: 999px; font-size: 12px; background: var(--ai-surface); border: var(--ai-border); }
    .tier { color: var(--ai-text-muted); }
    .grid { list-style: none; padding: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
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
