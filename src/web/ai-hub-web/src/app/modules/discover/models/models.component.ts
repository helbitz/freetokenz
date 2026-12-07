import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiClient } from '../../../core/api-client';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

interface ModelItem {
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
  provenance: { lastVerifiedUtc: string | null };
  isSponsored?: boolean;
  affiliateUrl?: string;
}

interface ModelNested {
  name: string;
}

@Component({
  selector: 'ai-models',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge, MatIconModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2>Models</h2>
    <div class="toolbar">
      <input type="search" placeholder="Search models..." [value]="query()"
        (input)="onQuery($event)" />
      <button (click)="load()">Search</button>
    </div>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>
    <div class="affiliate-disclosure" *ngIf="hasSponsored()">
      <mat-icon>info</mat-icon>
      <span>Some listings may include affiliate links. We only recommend tools we've verified.</span>
    </div>
    <ul class="grid" *ngIf="items().length > 0">
      <li *ngFor="let m of items()" class="card" [class.sponsored]="m.isSponsored">
        <a [routerLink]="['/discover/models', m.slug]">
          <span class="name">{{ m.name }}</span>
          <span class="badges">
            <ai-status-badge [kind]="m.apiCompatible ? 'free' : 'limited'"
              [label]="m.apiCompatible ? 'API' : 'Limited'"></ai-status-badge>
            <ai-freshness-badge [lastVerified]="m.provenance?.lastVerifiedUtc"></ai-freshness-badge>
          </span>
        </a>
        @if (m.isSponsored) {
          <p class="sponsored-label">Sponsored listing</p>
        }
        @if (m.affiliateUrl) {
          <a [href]="m.affiliateUrl" target="_blank" class="affiliate-link" rel="sponsored noopener">
            Check on {{ m.providerName }}
          </a>
        }
      </li>
    </ul>
    <p *ngIf="items().length === 0 && !loading()">No models found.</p>
    <nav class="pagination" *ngIf="meta()">
      <button [disabled]="meta()!.page <= 1" (click)="go(meta()!.page - 1)">Previous</button>
      <span>Page {{ meta()!.page }} of {{ meta()!.totalPages }}</span>
      <button [disabled]="meta()!.page >= meta()!.totalPages" (click)="go(meta()!.page + 1)">Next</button>
    </nav>
  `,
  styles: [`
    .toolbar { display: flex; gap: 8px; margin-bottom: 16px; }
    .search { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
    .grid { list-style: none; padding: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .card.sponsored { border-color: var(--ai-accent); background: var(--ai-accent-weak); }
    .card a { text-decoration: none; color: inherit; display: flex; justify-content: space-between; align-items: center; }
    .name { font-weight: 600; font-size: 16px; }
    .badges { display: flex; gap: 6px; }
    .sponsored-label { color: var(--ai-accent); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 6px; }
    .affiliate-link { display: block; margin-top: 8px; color: var(--ai-accent); font-size: 13px; text-decoration: underline; }
    .affiliate-disclosure { display: flex; align-items: center; gap: 6px; padding: 8px 12px; background: var(--ai-surface); border-radius: var(--ai-radius-sm); border: var(--ai-border); margin-bottom: 16px; font-size: 12px; color: var(--ai-text-muted); }
    .affiliate-disclosure mat-icon { font-size: 16px; }
    .pagination { display: flex; gap: 12px; align-items: center; justify-content: center; margin-top: 20px; }
    .pagination button { padding: 6px 14px; border-radius: var(--ai-radius-sm); cursor: pointer; }
    .pagination button:disabled { opacity: .5; cursor: default; }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class ModelsComponent {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  query = signal('');
  private readonly page = signal(1);
  items = signal<ModelItem[]>([]);
  meta = signal<{ page: number; pageSize: number; totalItems: number; totalPages: number } | null>(null);

  hasSponsored = () => this.items().some(m => m.isSponsored);

  load(page: number = this.page()) {
    this.page.set(page);
    this.loading.set(true);
    const q = this.query();
    // ModelsController binds `query` (not `q`) and returns ApiResponse<PagedResult>
    // whose data has { items, total, page, pageSize, totalPages }.
    this.http.get<ApiResponse<{ items: ModelItem[]; page: number; pageSize: number; total: number; totalPages: number }>>(`/api/models?query=${encodeURIComponent(q)}&page=${page}&pageSize=20`)
      .subscribe({
        next: res => {
          const data = res.data;
          if (data?.items) {
            this.items.set(data.items);
            this.meta.set({ page: data.page, pageSize: data.pageSize, totalItems: data.total, totalPages: data.totalPages });
          }
          this.loading.set(false);
        },
        error: err => { this.error.set(err.message ?? 'Failed to load'); this.loading.set(false); }
      });
  }

  go(page: number) { this.load(page); }
  onQuery(e: Event) { this.query.set((e.target as HTMLInputElement).value); }

  constructor() { this.load(); }
}
