import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { CompareService } from '../core/compare.service';

interface CompareRow {
  modelSlug?: string;
  modelName?: string;
  providerSlug?: string;
  providerName?: string;
  parameterCountB?: number | null;
  contextWindow?: number | null;
  inputCostPerM?: number | null;
  outputCostPerM?: number | null;
  hasFreeTier?: boolean;
  apiCompatible?: boolean;
  openAiCompatible?: boolean;
  toolCalling?: boolean;
  vision?: boolean;
  requestsPerDay?: number | null;
}

@Component({
  selector: 'ai-compare',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <h2>Compare</h2>
    <p class="subtitle">Side-by-side comparison of selected models and providers (§34).</p>

    <div class="empty" *ngIf="items().length === 0">
      <p>No items selected for comparison.</p>
      <p class="hint">Use the "Compare" button on model or provider pages to add items here (max 5).</p>
    </div>

    <div *ngIf="items().length > 0" class="compare-panel">
      <div class="header-row">
        <span class="count">{{ items().length }} item(s) selected</span>
        <button mat-stroked-button (click)="compare.clear()">Clear all</button>
      </div>

      <table class="compare-table">
        <thead>
          <tr>
            <th>Attribute</th>
            <th *ngFor="let item of items()">{{ item.name }}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Type</td><td *ngFor="let item of items()">{{ item.type }}</td></tr>
          <tr *ngIf="hasModels()"><td colspan="100%" class="section-header">Model Details</td></tr>
          <tr *ngIf="hasModels()"><td>Parameters</td><td *ngFor="let r of modelRows()">{{ r.parameterCountB ? (r.parameterCountB + 'B') : '—' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Context</td><td *ngFor="let r of modelRows()">{{ r.contextWindow ?? '—' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Input cost/1M</td><td *ngFor="let r of modelRows()">{{ r.inputCostPerM != null ? ('$ ' + r.inputCostPerM) : '—' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Output cost/1M</td><td *ngFor="let r of modelRows()">{{ r.outputCostPerM != null ? ('$ ' + r.outputCostPerM) : '—' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Free tier</td><td *ngFor="let r of modelRows()">{{ r.hasFreeTier ? 'Yes' : 'No' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Free requests/day</td><td *ngFor="let r of modelRows()">{{ r.requestsPerDay ?? '—' }}</td></tr>
          <tr *ngIf="hasModels()"><td>API</td><td *ngFor="let r of modelRows()">{{ r.apiCompatible ? 'Yes' : 'No' }}</td></tr>
          <tr *ngIf="hasModels()"><td>OpenAI compat</td><td *ngFor="let r of modelRows()">{{ r.openAiCompatible ? 'Yes' : 'No' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Tool calling</td><td *ngFor="let r of modelRows()">{{ r.toolCalling ? 'Yes' : 'No' }}</td></tr>
          <tr *ngIf="hasModels()"><td>Vision</td><td *ngFor="let r of modelRows()">{{ r.vision ? 'Yes' : 'No' }}</td></tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .empty { text-align: center; padding: 40px; color: var(--ai-text-muted); }
    .hint { font-size: 13px; }
    .compare-panel { overflow-x: auto; }
    .header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
    .count { font-size: 13px; color: var(--ai-text-muted); }
    .compare-table { width: 100%; border-collapse: collapse; min-width: 600px; }
    .compare-table th, .compare-table td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--ai-border); font-size: 13px; }
    .compare-table th { background: var(--ai-surface); font-weight: 600; color: var(--ai-text-muted); }
    .compare-table td:first-child { font-weight: 600; color: var(--ai-text-muted); }
    .section-header { background: var(--ai-accent-weak); color: var(--ai-accent) !important; font-weight: 600 !important; }
  `]
})
export class CompareComponent implements OnInit {
  compare = inject(CompareService);
  private http = inject(HttpClient);

  items = this.compare.items;
  modelRows = signal<CompareRow[]>([]);

  hasModels() { return this.items().some(i => i.type === 'model'); }

  ngOnInit() {
    const items = this.items();
    const rows: CompareRow[] = [];
    for (const item of items) {
      if (item.type === 'model') {
        this.http.get<any>(`/api/models/${item.slug}`).subscribe({
          next: res => {
            const data = res.data;
            rows.push({
              modelSlug: data.slug,
              modelName: data.name,
              parameterCountB: data.parameterCountB,
              contextWindow: data.contextWindow,
              apiCompatible: data.providerOffers?.some((po: any) => po.apiCompatible),
              openAiCompatible: data.providerOffers?.some((po: any) => po.openAiCompatible),
              toolCalling: data.capabilities?.includes('ToolCalling'),
              vision: data.capabilities?.includes('Vision'),
              inputCostPerM: data.providerOffers?.[0]?.pricingPlans?.[0]?.inputCostPerM,
              outputCostPerM: data.providerOffers?.[0]?.pricingPlans?.[0]?.outputCostPerM,
              hasFreeTier: data.providerOffers?.[0]?.freeOffers?.length > 0,
              requestsPerDay: data.providerOffers?.[0]?.freeOffers?.[0]?.requestsPerDay
            });
            this.modelRows.set([...rows]);
          }
        });
      }
    }
  }
}
