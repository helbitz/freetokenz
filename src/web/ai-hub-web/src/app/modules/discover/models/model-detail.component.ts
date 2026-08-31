import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiClient } from '../../../core/api-client';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface ModelDetail {
  id: string;
  name: string;
  slug: string;
  modality: string;
  description: string;
  providerId: string;
  providerName: string;
  pricingPlanId: string | null;
  openAiCompatible: boolean;
  apiCompatible: boolean;
  contextWindow: number | null;
  architectureKind: string | null;
  coding: boolean | null;
  vision: boolean | null;
  freeTierSummary: string | null;
  reliabilityScore: number | null;
  website: string | null;
  provenance: { lastVerifiedUtc: string | null };
  models: ModelNested[];
}

interface ModelNested {
  name: string;
}

@Component({
  selector: 'ai-model-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <a [routerLink]="['/discover/models']" class="back">← Back to models</a>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>
    <div *ngIf="data()">
      <h2>{{ data()!.name }}</h2>
      <p *ngIf="data()!.freeTierSummary" class="tier">{{ data()!.freeTierSummary }}</p>
      <span class="badges">
        <ai-status-badge [kind]="data()!.apiCompatible ? 'free' : 'limited'"
          [label]="data()!.apiCompatible ? 'API' : 'Limited'"></ai-status-badge>
        <ai-freshness-badge [lastVerified]="data()!.provenance?.lastVerifiedUtc"></ai-freshness-badge>
      </span>
      <span class="reliability" *ngIf="data()!.reliabilityScore">Reliability {{ data()!.reliabilityScore }}</span>
      <a *ngIf="data()!.website" class="website" [href]="data()!.website" target="_blank" rel="noreferrer">Website</a>
      <h3>Models</h3>
      <ul class="grid">
        <a *ngFor="let m of data()!.models" class="card">
              <span class="name">{{ m.name }}</span>
            </a>
      </ul>
    </div>
  `,
  styles: [`
    .back { display: inline-block; margin-bottom: 12px; color: var(--ai-accent); text-decoration: none; }
    .badges { display: flex; gap: 6px; margin: 8px 0; }
    .reliability { padding: 2px 10px; border-radius: 999px; font-size: 12px; background: var(--ai-surface); border: var(--ai-border); }
    .tier { color: var(--ai-text-muted); }
    .grid { list-style: none; padding: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .website { color: var(--ai-accent); }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class ModelDetailComponent {
  private api = inject(ApiClient);
  private http = inject(HttpClient);
  data = signal<ModelDetail | null>(null);
  loading = signal(true);
  error = signal('');

  constructor() {
    const route = inject(ActivatedRoute);
    const slug = route.snapshot.paramMap.get('slug') ?? '';
    if (!slug) { this.error.set('Missing slug'); this.loading.set(false); return; }
    this.http.get<ApiResponse<ModelDetail>>(`/api/models/${slug}`).subscribe({
      next: res => { this.data.set(res.data ?? null); this.loading.set(false); },
      error: err => { this.error.set(err.message ?? 'Failed to load'); this.loading.set(false); }
    });
  }
}