import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';
import { MatOptionModule } from '@angular/material/core';

interface FreeOfferItem {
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
  provenance: { lastVerifiedUtc: string | null };
}

@Component({
  selector: 'ai-free-ai',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge, MatSelectModule, MatOptionModule],
  template: `
    <h2>Free AI</h2>
    <p class="subtitle">Cloud AI models accessible at no monetary cost. Primary feature (§7).</p>
    <div class="toolbar">
          <input type="search" placeholder="Search free offers..." [value]="query()"
            (input)="onQuery($event)" />
          <mat-select placeholder="Provider" [value]="providerFilter()" (selectionChange)="providerFilter.set($event.value); load()">
            <mat-option value="">All</mat-option>
            <mat-option value="openai">OpenAI</mat-option>
            <mat-option value="anthropic">Anthropic</mat-option>
            <mat-option value="google">Google</mat-option>
          </mat-select>
          <mat-select placeholder="Model Type" [value]="modelTypeFilter()" (selectionChange)="modelTypeFilter.set($event.value); load()">
            <mat-option value="">All</mat-option>
            <mat-option value="coding">Coding</mat-option>
            <mat-option value="reasoning">Reasoning</mat-option>
            <mat-option value="vision">Vision</mat-option>
          </mat-select>
          <!-- Values must match the AccessType enum the server filters on (§7.1). -->
          <mat-select placeholder="Free Limit" [value]="limitFilter()" (selectionChange)="limitFilter.set($event.value); load()">
            <mat-option value="">All</mat-option>
            <mat-option value="CompletelyFree">Completely free</mat-option>
            <mat-option value="FreeTier">Free tier</mat-option>
            <mat-option value="FreeWithDailyQuota">Daily quota</mat-option>
            <mat-option value="PromotionalFreeAccess">Promotional</mat-option>
          </mat-select>
          <button (click)="load()">Search</button>
        </div>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>
    <ul class="grid" *ngIf="items().length > 0">
      <li *ngFor="let f of items()" class="card">
        <a [routerLink]="['/discover/free-ai', f.id]">
          <span class="name">{{ f.providerName }} — {{ f.modelName }}</span>
          <span class="badges">
            <ai-status-badge [kind]="f.api ? 'free' : 'limited'"
              [label]="f.api ? 'API' : 'Limited'"></ai-status-badge>
            <ai-freshness-badge [lastVerified]="f.provenance?.lastVerifiedUtc"></ai-freshness-badge>
          </span>
        </a>
      </li>
    </ul>
    <p *ngIf="items().length === 0 && !loading()">No free offers found.</p>
    <nav class="pagination" *ngIf="meta()">
      <button [disabled]="meta()!.page <= 1" (click)="go(meta()!.page - 1)">Previous</button>
      <span>Page {{ meta()!.page }} of {{ meta()!.totalPages }}</span>
      <button [disabled]="meta()!.page >= meta()!.totalPages" (click)="go(meta()!.page + 1)">Next</button>
    </nav>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .toolbar { display: flex; gap: 8px; margin-bottom: 16px; }
    .search { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
    .grid { list-style: none; padding: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .card a { text-decoration: none; color: inherit; display: flex; justify-content: space-between; align-items: center; }
    .name { font-weight: 600; font-size: 16px; }
    .badges { display: flex; gap: 6px; }
    .pagination { display: flex; gap: 12px; align-items: center; justify-content: center; margin-top: 20px; }
    .pagination button { padding: 6px 14px; border-radius: var(--ai-radius-sm); cursor: pointer; }
    .pagination button:disabled { opacity: .5; cursor: default; }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class FreeAiComponent {
  private http = inject(HttpClient);
  query = signal('');
  providerFilter = signal('');
  modelTypeFilter = signal('');
  limitFilter = signal('');
  private readonly page = signal(1);
  items = signal<FreeOfferItem[]>([]);
  meta = signal<{ page: number; pageSize: number; totalItems: number; totalPages: number } | null>(null);
  loading = signal(false);
  error = signal('');

  load(page: number = this.page()) {
    this.page.set(page);
    this.loading.set(true);
    const params = new URLSearchParams();
    // FreeOffersController binds: query, provider (slug), modelType, accessType,
    // page, pageSize... returns ApiResponse<PagedResult> (data.total, not totalItems).
    if (this.query()) params.set('query', this.query());
    if (this.providerFilter()) params.set('provider', this.providerFilter());
    if (this.modelTypeFilter()) params.set('modelType', this.modelTypeFilter());
    if (this.limitFilter()) params.set('accessType', this.limitFilter());
    params.set('page', String(page));
    params.set('pageSize', '20');
    this.http.get<ApiResponse<{ items: FreeOfferItem[]; page: number; pageSize: number; total: number; totalPages: number }>>(`/api/free-offers?${params}`)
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