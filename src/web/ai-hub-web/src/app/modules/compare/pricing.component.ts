import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../shared/models/api-response';
import { StatusBadge } from '../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../shared/components/freshness-badge.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

interface PricingRow {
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

interface WorkloadEstimateRow {
  providerModelId: string;
  modelName: string;
  providerName: string;
  estimatedMonthlyCost: number;
  inputCostPerM: number | null;
  outputCostPerM: number | null;
  hasFreeTier: boolean;
}

@Component({
  selector: 'ai-pricing',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2>Pricing Comparison</h2>
    <p class="subtitle">Compare input/output costs across providers (§12).</p>
    <div class="toolbar">
      <input type="search" placeholder="Filter by provider/model..." [value]="query()"
        (input)="onQuery($event)" />
      <button (click)="load()">Search</button>
    </div>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>
    <table class="table" *ngIf="items().length > 0">
      <thead>
        <tr><th>Model</th><th>Provider</th><th>Input/M</th><th>Output/M</th><th>Cache/M</th><th>Free</th></tr>
      </thead>
      <tbody>
        <tr *ngFor="let p of items()">
          <td>{{ p.modelName }}</td>
          <td>{{ p.providerName }}</td>
          <td>{{ p.inputCostPerM ?? '—' }}</td>
          <td>{{ p.outputCostPerM ?? '—' }}</td>
          <td>{{ p.cachedInputCostPerM ?? '—' }}</td>
          <td>{{ p.hasFreeTier ? 'Yes' : 'No' }}</td>
        </tr>
      </tbody>
    </table>
    <p *ngIf="items().length === 0 && !loading()">No pricing plans found.</p>
    <h3 *ngIf="workload().length > 0">Workload Estimate</h3>
    <ul class="grid" *ngIf="workload().length > 0">
      <li *ngFor="let item of workload()" class="card">
        <span class="name">{{ item.modelName }} — {{ item.providerName }}</span>
        <span class="cost">$ {{ item.estimatedMonthlyCost }}/mo</span>
      </li>
    </ul>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .toolbar { display: flex; gap: 8px; margin-bottom: 16px; }
    .search { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
    .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .table th, .table td { padding: 8px 12px; text-align: left; border-bottom: 1px solid var(--ai-border); }
    .table th { font-weight: 600; color: var(--ai-text-muted); }
    .grid { list-style: none; padding: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); display: flex; justify-content: space-between; align-items: center; }
    .name { font-weight: 500; }
    .cost { font-weight: 600; }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class PricingComponent {
  private http = inject(HttpClient);
  query = signal('');
  items = signal<PricingRow[]>([]);
  workload = signal<WorkloadEstimateRow[]>([]);
  loading = signal(false);
  error = signal('');

  load() {
    this.loading.set(true);
    const q = this.query();
    // PricingController.Compare binds provider/model/minContext (exact slugs);
    // returns ApiResponse<PagedResult<T>> — the list lives at data.items.
    const params = q ? `?model=${encodeURIComponent(q)}` : '';
    this.http.get<ApiResponse<{ items: PricingRow[] }>>(`/api/pricing${params}`).subscribe({
      next: res => { this.items.set(res.data?.items ?? []); this.loading.set(false); },
      error: err => { this.error.set(err.message ?? 'Failed to load'); this.loading.set(false); }
    });
    // Estimate returns ApiResponse<IReadOnlyList<T>> — data is the array.
    this.http.post<ApiResponse<WorkloadEstimateRow[]>>('/api/pricing/estimate', {
      monthlyInputTokens: 1_000_000, monthlyOutputTokens: 200_000, requestsPerDay: 100, averageContext: 8192
    }).subscribe({
      next: res => { this.workload.set(res.data ?? []); },
      error: () => { this.workload.set([]); }
    });
  }

  onQuery(e: Event) { this.query.set((e.target as HTMLInputElement).value); }

  constructor() { this.load(); }
}