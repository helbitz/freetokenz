import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

export interface ProviderItem {
  id: string;
  slug: string;
  name: string;
  logoStorageKey?: string;
  apiCompatible: boolean;
  openAiCompatible: boolean;
  reliabilityScore?: number;
  provenance?: { confidence?: string; lastVerifiedUtc?: string; freshnessCategory?: string };
}

@Component({
  selector: 'ai-providers',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <h2>Providers</h2>
    <div class="toolbar">
      <input #q class="search" type="search" placeholder="Search providers..."
             [value]="query()" (input)="query.set(q.value)" (keyup.enter)="load()" />
      <button (click)="load()">Search</button>
    </div>
    @if (loading()) { <p class="muted">Loading…</p> }
    @if (error()) { <p class="error">{{ error() }}</p> }
    <ul class="grid">
      @for (p of items(); track p.id) {
        <li class="card">
          <a [routerLink]="['/discover', 'providers', p.slug]">
            <span class="name">{{ p.name }}</span>
            <span class="badges">
              <ai-status-badge [kind]="p.apiCompatible ? 'free' : 'limited'" [label]="p.apiCompatible ? 'API' : 'Limited'"></ai-status-badge>
              @if (p.openAiCompatible) {
                <ai-status-badge kind="info" label="OpenAI compat"></ai-status-badge>
              }
            </span>
          </a>
          <ai-freshness-badge [lastVerified]="p.provenance?.lastVerifiedUtc"></ai-freshness-badge>
        </li>
      } @empty { <p class="muted">No providers found.</p> }
    </ul>
    <nav class="pagination" *ngIf="meta() as m">
      <button [disabled]="m.page <= 1" (click)="go(m.page - 1)">Previous</button>
      <span>Page {{ m.page }} of {{ m.totalPages }}</span>
      <button [disabled]="m.page >= m.totalPages" (click)="go(m.page + 1)">Next</button>
    </nav>
  `,
  styles: [`
    .toolbar { display: flex; gap: 8px; margin-bottom: 16px; }
    .search { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
    .grid { list-style: none; padding: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .card a { text-decoration: none; color: inherit; display: flex; justify-content: space-between; align-items: center; }
    .name { font-weight: 600; font-size: 16px; }
    .badges { display: flex; gap: 6px; }
    .pagination { display: flex; gap: 12px; align-items: center; justify-content: center; margin-top: 20px; }
    .pagination button { padding: 6px 14px; border-radius: var(--ai-radius-sm); cursor: pointer; }
    .pagination button:disabled { opacity: 0.5; cursor: default; }
  `]
})
export class ProvidersComponent {
  private readonly http = inject(HttpClient);
  query = signal('');
  items = signal<ProviderItem[]>([]);
  meta = signal<{ page: number; pageSize: number; totalItems: number; totalPages: number } | null>(null);
  loading = signal(false);
  error = signal('');

  constructor() { this.load(); }

  private readonly page = signal(1);

  load(page: number = this.page()) {
    this.page.set(page);
    this.loading.set(true);
    const q = this.query();
    this.http.get<ApiResponse<{ items: ProviderItem[]; total: number; page: number; pageSize: number; totalPages: number }>>(
      `/api/providers?q=${encodeURIComponent(q)}&page=${page}&pageSize=20`
    ).subscribe({
      next: (res) => {
        const d = res.data;
        if (d?.items) {
          this.items.set(d.items);
          this.meta.set({ page: d.page, pageSize: d.pageSize, totalItems: d.total, totalPages: d.totalPages });
        }
        this.loading.set(false);
      },
      error: (e) => { this.error.set(e.message ?? 'Failed to load'); this.loading.set(false); }
    });
  }

  go(page: number) { this.load(page); }
}
