import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface ModelDetail {
  id: string;
  slug: string;
  name: string;
  developer: string | null;
  family: string | null;
  releaseDate: string | null;
  architecture: { type: string; parameterCount: number | null; contextLength: number | null } | string;
  parameterCountB: number | null;
  activeParametersB: number | null;
  contextWindow: number | null;
  modalities: string | null;
  license: string | null;
  lastVerifiedUtc: string | null;
  confidence: string;
  provenance: { lastVerifiedUtc: string | null; confidence: string | null; freshnessCategory: string | null } | null;
  capabilities: string[];
  providerOffers: ProviderOffers[];
  quantizations: QuantizationInfo[];
  benchmarks: BenchmarkScore[];
  localRequirements: { name: string; minimum: string; recommended: string }[] | null;
  runLocally: { description: string } | null;
  reviews: { author: string; rating: number }[] | null;
  discussions: { id: string; title: string }[] | null;
  versions: { name: string }[] | null;
}

interface ProviderOffers {
  providerModelId: string;
  providerName: string;
  providerSlug: string;
  apiCompatible: boolean;
  openAiCompatible: boolean;
  freeOffers: FreeOfferSummary[];
  pricingPlans: PricingPlan[];
}

interface FreeOfferSummary {
  id: string;
  providerName: string;
  modelName: string;
  accessType: string;
  requestsPerDay: number | null;
  contextWindow: number | null;
  toolCalling: boolean;
  vision: boolean;
  api: boolean;
}

interface PricingPlan {
  id: string;
  modelName: string;
  providerName: string;
  inputCostPerM: number | null;
  outputCostPerM: number | null;
  cachedInputCostPerM: number | null;
  batchCostPerM: number | null;
  hasFreeTier: boolean;
  contextWindow: number | null;
}

interface QuantizationInfo {
  name: string;
  format: string | null;
  bitsPerWeight: number | null;
  estimatedVramGb: number | null;
  estimatedRamGb: number | null;
  confidence: string | null;
}

interface BenchmarkScore {
  benchmarkName: string;
  score: number | null;
  unit: string | null;
  confidence: string | null;
}

@Component({
  selector: 'ai-model-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, FreshnessBadge],
  template: `
    <a [routerLink]="['/discover/models']" class="back">← Back to models</a>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div *ngIf="data() as m">
      <!-- Header -->
      <header class="header">
        <h2>{{ m.name }}</h2>
        <p class="meta">{{ m.developer }} · {{ m.parameterCountB ? (m.parameterCountB + 'B params') : '—' }} · {{ m.contextWindow ? (m.contextWindow + ' ctx') : '—' }}</p>
        <span class="badges">
          <span class="api-badge" *ngIf="m.providerOffers.some(po => po.apiCompatible)">API</span>
          <ai-freshness-badge [lastVerified]="m.provenance?.lastVerifiedUtc"></ai-freshness-badge>
        </span>
      </header>

      <!-- Action buttons (§10) -->
      <div class="actions">
        <button mat-flat-button color="primary" (click)="tryOnline(m)">Try Online</button>
        <button mat-stroked-button (click)="copyApiEndpoint(m)">API Endpoint</button>
        <button mat-stroked-button (click)="downloadModel(m)">Download</button>
        <button mat-stroked-button (click)="addToCompare(m)">Compare</button>
      </div>

      <!-- Capabilities -->
      <section *ngIf="m.capabilities.length > 0">
        <h3>Capabilities</h3>
        <div class="capabilities">
          <span class="cap" *ngFor="let c of m.capabilities">{{ c }}</span>
        </div>
      </section>

      <!-- Provider offers (free + pricing) -->
      <section *ngIf="m.providerOffers.length > 0">
        <h3>Available From</h3>
        <div class="provider-offers">
          <div class="po-card" *ngFor="let po of m.providerOffers">
            <span class="ai-status-badge" *ngFor="let po of m.providerOffers"></span>
            <span class="po-name">{{ po.providerName }}</span>
            <div class="po-badges">
              <span class="badge" *ngIf="po.apiCompatible">API</span>
              <span class="badge" *ngIf="po.openAiCompatible">OpenAI compat</span>
            </div>
            <div class="po-offers" *ngIf="po.freeOffers.length > 0">
              <span class="offer" *ngFor="let fo of po.freeOffers">
                {{ fo.accessType }}: {{ fo.requestsPerDay ? (fo.requestsPerDay + ' req/day') : 'Unlimited' }}
              </span>
            </div>
            <div class="po-pricing" *ngIf="po.pricingPlans.length > 0">
              <span class="price" *ngFor="let p of po.pricingPlans">
                $ {{ p.inputCostPerM ?? '?' }} / $ {{ p.outputCostPerM ?? '?' }} per 1M tokens
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Benchmarks -->
      <section *ngIf="m.benchmarks.length > 0">
        <h3>Benchmarks</h3>
        <table class="benchmarks">
          <thead><tr><th>Benchmark</th><th>Score</th><th>Confidence</th></tr></thead>
          <tbody>
            <tr *ngFor="let b of m.benchmarks">
              <td>{{ b.benchmarkName }}</td>
              <td>{{ b.score ?? '—' }} {{ b.unit ?? '' }}</td>
              <td>{{ b.confidence ?? '—' }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Quantizations -->
      <section *ngIf="m.quantizations.length > 0">
        <h3>Quantizations</h3>
        <div class="quantizations">
          <div class="q-card" *ngFor="let q of m.quantizations">
            <span class="q-name">{{ q.name }}</span>
            <span class="q-meta">{{ q.format }} · {{ q.bitsPerWeight }}bit</span>
            <span class="q-meta">{{ q.estimatedVramGb ? (q.estimatedVramGb + 'GB VRAM') : '' }} {{ q.estimatedRamGb ? ('· ' + q.estimatedRamGb + 'GB RAM') : '' }}</span>
          </div>
        </div>
      </section>

      <!-- Architecture -->
      <section *ngIf="m.architecture && typeof m.architecture === 'object'">
        <h3>Architecture</h3>
        <div class="architecture">
          <span class="arch-item"><strong>Type:</strong> {{ m.architecture?.type ?? '—' }}</span>
          <span class="arch-item"><strong>Parameters:</strong> {{ m.architecture?.parameterCount ? m.architecture.parameterCount + 'B' : '—' }}</span>
          <span class="arch-item"><strong>Context:</strong> {{ m.architecture?.contextLength ? m.architecture.contextLength + ' tokens' : '—' }}</span>
        </div>
      </section>

      <!-- Local Requirements -->
      <section *ngIf="(m.localRequirements?.length ?? 0) > 0">
        <h3>Local Requirements</h3>
        <table class="requirements">
          <thead><tr><th>Component</th><th>Minimum</th><th>Recommended</th></tr></thead>
          <tbody>
            <tr *ngFor="let r of m.localRequirements">
              <td>{{ r.name }}</td>
              <td>{{ r.minimum }}</td>
              <td>{{ r.recommended }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <!-- Run Locally -->
      <section *ngIf="m.runLocally">
        <h3>Run Locally</h3>
        <div class="run-locally">
          <p>{{ m.runLocally.description }}</p>
          <a [routerLink]="['/local-ai/can-i-run-it']" [queryParams]="{ model: m.slug }">Check Compatibility</a>
        </div>
      </section>

      <!-- Reviews -->
      <section *ngIf="(m.reviews?.length ?? 0) > 0">
        <h3>Reviews</h3>
        <div class="reviews">
          <div *ngFor="let r of m.reviews">
            <span>{{ r.author }}</span> {{ r.rating }}/5
          </div>
        </div>
      </section>

      <!-- Discussions -->
      <section *ngIf="(m.discussions?.length ?? 0) > 0">
        <h3>Discussions</h3>
        <div *ngFor="let d of m.discussions"><a [routerLink]="['/community/discussions', d.id]">{{ d.title }}</a></div>
      </section>

      <!-- Versions -->
      <section *ngIf="(m.versions?.length ?? 0) > 0">
        <h3>Versions</h3>
        <ul>
          <li *ngFor="let v of m.versions">{{ v.name }}</li>
        </ul>
      </section>

      <!-- Cross-links -->
      <section class="cross-links">
        <h3>Learn More</h3>
        <div class="links">
          <a [routerLink]="['/learn/tutorials']" [queryParams]="{ model: m.slug }">Tutorials</a>
          <a [routerLink]="['/news']" [queryParams]="{ model: m.slug }">News</a>
          <a [routerLink]="['/compare/pricing']" [queryParams]="{ model: m.slug }">Compare Prices</a>
          <a [routerLink]="['/local-ai/can-i-run-it']" [queryParams]="{ model: m.slug }">Can I Run It?</a>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .back { display: inline-block; margin-bottom: 12px; color: var(--ai-accent); text-decoration: none; }
    .header { margin-bottom: 16px; }
    .header h2 { margin: 0 0 4px; }
    .meta { color: var(--ai-text-muted); font-size: 14px; margin: 0 0 8px; }
    .badges { display: flex; gap: 6px; }
    .actions { display: flex; gap: 8px; margin: 16px 0; flex-wrap: wrap; }
    section { margin-top: 24px; }
    section h3 { font-size: 16px; font-weight: 600; margin: 0 0 12px; }
    .capabilities { display: flex; gap: 6px; flex-wrap: wrap; }
    .cap { font-size: 12px; padding: 4px 10px; border-radius: 999px; background: var(--ai-accent-weak); color: var(--ai-accent); }
    .provider-offers { display: grid; gap: 12px; }
    .po-card { padding: 14px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); }
    .po-name { font-weight: 600; color: var(--ai-accent); text-decoration: none; }
    .po-badges { display: flex; gap: 4px; margin: 6px 0; }
    .badge { font-size: 10px; padding: 2px 8px; border-radius: 999px; background: var(--ai-accent-weak); color: var(--ai-accent); }
    .po-offers, .po-pricing { display: flex; flex-direction: column; gap: 2px; font-size: 13px; color: var(--ai-text-muted); margin-top: 4px; }
    .benchmarks { width: 100%; border-collapse: collapse; }
    .benchmarks th, .benchmarks td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--ai-border); font-size: 13px; }
    .benchmarks th { color: var(--ai-text-muted); font-weight: 600; }
    .quantizations { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 8px; }
    .q-card { padding: 10px 14px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-sm); }
    .q-name { display: block; font-weight: 600; font-size: 13px; }
    .q-meta { display: block; font-size: 11px; color: var(--ai-text-muted); }
    .cross-links .links { display: flex; gap: 12px; flex-wrap: wrap; }
    .cross-links a { font-size: 13px; color: var(--ai-accent); text-decoration: none; padding: 4px 12px; border: var(--ai-border); border-radius: 999px; }
    .cross-links a:hover { background: var(--ai-accent-weak); }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class ModelDetailComponent {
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

  tryOnline(m: ModelDetail) {
    const offer = m.providerOffers.find(po => po.apiCompatible);
    if (offer) window.open(`https://${offer.providerSlug}`, '_blank');
  }

  copyApiEndpoint(m: ModelDetail) {
    const offer = m.providerOffers.find(po => po.apiCompatible);
    if (offer) navigator.clipboard.writeText(`https://api.${offer.providerSlug}.com/v1`);
  }

  downloadModel(m: ModelDetail) {
    window.open(`https://huggingface.co/${m.slug}`, '_blank');
  }

  addToCompare(m: ModelDetail) {
    // Phase 2.5: add to comparison store
    console.log('Add to compare:', m.slug);
  }
}