import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface FreeOfferDetail {
  id: string;
  providerName: string;
  modelName: string;
  accessType: string;
  requestsPerDay: number | null;
  requestsPerMinute: number | null;
  inputTokensPerMonth: number | null;
  outputTokensPerMonth: number | null;
  contextWindow: number | null;
  toolCalling: boolean;
  vision: boolean;
  api: boolean;
  freeTierSummary: string | null;
  provenance: { lastVerifiedUtc: string | null };
}

@Component({
  selector: 'ai-free-ai-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <a [routerLink]="['/discover/free-ai']" class="back">← Back to Free AI</a>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>
    <div *ngIf="data()">
      <h2>{{ data()!.providerName }} — {{ data()!.modelName }}</h2>
      <span class="badges">
        <ai-status-badge [kind]="data()!.api ? 'free' : 'limited'"
          [label]="data()!.api ? 'API' : 'Limited'"></ai-status-badge>
        <ai-freshness-badge [lastVerified]="data()!.provenance?.lastVerifiedUtc"></ai-freshness-badge>
      </span>
      <p *ngIf="data()!.freeTierSummary" class="tier">{{ data()!.freeTierSummary }}</p>
      <dl class="details">
        <dt>Access</dt><dd>{{ data()!.accessType }}</dd>
        <dt>Requests/day</dt><dd>{{ data()!.requestsPerDay ?? '—' }}</dd>
        <dt>Requests/min</dt><dd>{{ data()!.requestsPerMinute ?? '—' }}</dd>
        <dt>Context window</dt><dd>{{ data()!.contextWindow ?? '—' }}</dd>
        <dt>Tool calling</dt><dd>{{ data()!.toolCalling ? 'Yes' : 'No' }}</dd>
        <dt>Vision</dt><dd>{{ data()!.vision ? 'Yes' : 'No' }}</dd>
      </dl>
    </div>
  `,
  styles: [`
    .back { display: inline-block; margin-bottom: 12px; color: var(--ai-accent); text-decoration: none; }
    .badges { display: flex; gap: 6px; margin: 8px 0; }
    .tier { color: var(--ai-text-muted); }
    .details { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; }
    dt { font-weight: 600; color: var(--ai-text-muted); }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class FreeAiDetailComponent {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  data = signal<FreeOfferDetail | null>(null);
  loading = signal(true);
  error = signal('');

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) { this.error.set('Missing id'); this.loading.set(false); return; }
    this.http.get<{ data: FreeOfferDetail }>(`/api/free-offers/${id}`).subscribe({
      next: res => { this.data.set(res.data); this.loading.set(false); },
      error: err => { this.error.set(err.message ?? 'Failed to load'); this.loading.set(false); }
    });
  }
}