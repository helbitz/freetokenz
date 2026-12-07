import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { CompareService } from '../../../core/compare.service';
import { StatusBadge } from '../../../shared/components/status-badge.component';

export interface FreeTierComparison {
  providerSlug: string;
  providerName: string;
  modelSlug: string;
  modelName: string;
  freeTierLimit: string;
  freeTierUnits: string;
  inputPrice: number;
  outputPrice: number;
  contextWindow: number;
  freeTierAvailability: 'generous' | 'limited' | 'none';
  lastUpdated: string;
}

@Component({
  selector: 'ai-free-tiers-compare',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule,
    MatTableModule, MatSortModule, MatSelectModule, StatusBadge],
  template: `
    <header class="sec-head">
      <h1>Free Tier Comparison</h1>
      <p class="sub">Side-by-side comparison of free tier offerings across providers (§7, §11).</p>
      <div class="controls">
        <mat-form-field appearance="outline" style="width:180px">
          <mat-label>Sort by</mat-label>
          <mat-select [value]="sortBy()" (selectionChange)="sortBy.set($event.value); sortData()">
            <mat-option value="providerName">Provider</mat-option>
            <mat-option value="freeTierAvailability">Free tier generosity</mat-option>
            <mat-option value="contextWindow">Context window</mat-option>
            <mat-option value="outputPrice">Price</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Filter</mat-label>
          <mat-select [value]="filter()" (selectionChange)="filter.set($event.value); applyFilter()">
            <mat-option value="all">All tiers</mat-option>
            <mat-option value="generous">Has free tier</mat-option>
            <mat-option value="limited">Limited free tier</mat-option>
            <mat-option value="none">No free tier</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading comparisons…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="comparison-section" *ngIf="filteredData().length">
      <table mat-table [dataSource]="filteredData()" class="comparison-table">
        <ng-container matColumnDef="providerName">
          <th mat-header-cell *matHeaderCellDef>Provider</th>
          <td mat-cell *matCellDef="let row">
            <a [routerLink]="['/discover/providers', row.providerSlug]" class="provider-link">{{ row.providerName }}</a>
          </td>
        </ng-container>

        <ng-container matColumnDef="modelName">
          <th mat-header-cell *matHeaderCellDef>Model</th>
          <td mat-cell *matCellDef="let row">
            <a [routerLink]="['/discover/models', row.modelSlug]" class="model-link">{{ row.modelName }}</a>
          </td>
        </ng-container>

        <ng-container matColumnDef="freeTierAvailability">
          <th mat-header-cell *matHeaderCellDef>Free Tier</th>
          <td mat-cell *matCellDef="let row">
            <ai-status-badge [kind]="row.freeTierAvailability === 'generous' ? 'free' : row.freeTierAvailability === 'limited' ? 'limited' : 'paid'"
              [label]="row.freeTierAvailability === 'generous' ? 'Free' : row.freeTierAvailability === 'limited' ? 'Limited' : 'Paid only'">
            </ai-status-badge>
          </td>
        </ng-container>

        <ng-container matColumnDef="freeTierLimit">
          <th mat-header-cell *matHeaderCellDef>Free Limit</th>
          <td mat-cell *matCellDef="let row">{{ row.freeTierLimit }}</td>
        </ng-container>

        <ng-container matColumnDef="contextWindow">
          <th mat-header-cell *matHeaderCellDef>Context</th>
          <td mat-cell *matCellDef="let row">{{ formatContext(row.contextWindow) }}</td>
        </ng-container>

        <ng-container matColumnDef="inputPrice">
          <th mat-header-cell *matHeaderCellDef>Input $/1M</th>
          <td mat-cell *matCellDef="let row">{{ row.inputPrice | currency:'USD':'symbol':'1.0-4' }}</td>
        </ng-container>

        <ng-container matColumnDef="outputPrice">
          <th mat-header-cell *matHeaderCellDef>Output $/1M</th>
          <td mat-cell *matCellDef="let row">{{ row.outputPrice | currency:'USD':'symbol':'1.0-4' }}</td>
        </ng-container>

        <ng-container matColumnDef="lastUpdated">
          <th mat-header-cell *matHeaderCellDef>Updated</th>
          <td mat-cell *matCellDef="let row">{{ row.lastUpdated }}</td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="comparison-row"
          [class.generous]="row.freeTierAvailability === 'generous'"
          (click)="selectRow(row)"></tr>
      </table>
    </div>

    <p *ngIf="!filteredData().length && !loading()" class="empty-main">No comparisons match the current filter.</p>

    <section class="legend-section">
      <h2>Understanding Free Tiers</h2>
      <div class="legend-grid">
        <div class="legend-card generous">
          <h3>Generous Free Tier</h3>
          <p>Providers offering meaningful free access — enough for regular testing and light production use.</p>
          <p class="example">e.g., Gemini Flash: 15 req/sec, 1M tokens/day free</p>
        </div>
        <div class="legend-card limited">
          <h3>Limited Free Tier</h3>
          <p>Free access with strict rate limits or small daily quotas — suitable for occasional testing.</p>
          <p class="example">e.g., GPT-4o Mini: limited requests per minute on free plan</p>
        </div>
        <div class="legend-card paid">
          <h3>Paid Only</h3>
          <p>No free tier available — requires paid subscription or pay-as-you-go billing.</p>
          <p class="example">e.g., Claude 3.5 Sonnet: no free tier, paid via API only</p>
        </div>
      </div>
      <p class="legend-note">Prices and limits change frequently. Last updated timestamps are shown in the table. See SCHEDULE.md §7 for details.</p>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .controls { display: flex; gap: 12px; align-items: flex-start; }
    .comparison-section { background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); overflow: hidden; margin-bottom: 32px; }
    .comparison-table { width: 100%; }
    .comparison-table th { background: var(--ai-surface-elevated); font-size: 12px; text-transform: uppercase;
      letter-spacing: 0.04em; color: var(--ai-text-muted); font-weight: 500; }
    .comparison-table td { padding: 12px 14px; border-bottom: var(--ai-border-subtle); font-size: 13px; }
    .comparison-row { cursor: pointer; transition: background 0.15s; }
    .comparison-row:hover { background: var(--ai-surface-elevated); }
    .comparison-row.generous { background: #f1f8e9; }
    .comparison-row.generous:hover { background: #e8f5e1; }
    .provider-link { color: var(--ai-text); text-decoration: none; font-weight: 500; }
    .provider-link:hover { color: var(--ai-accent); }
    .model-link { color: var(--ai-text-muted); text-decoration: none; font-size: 12px; }
    .model-link:hover { color: var(--ai-accent); }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .legend-section { padding: 20px; background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); }
    .legend-section h2 { font-size: 20px; margin: 0 0 14px; }
    .legend-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 14px; }
    .legend-card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .legend-card.generous { background: #f1f8e9; border-color: #a5d6a7; }
    .legend-card.limited { background: #fff8e1; border-color: #ffe082; }
    .legend-card.paid { background: #f5f5f5; border-color: #e0e0e0; }
    .legend-card h3 { font-size: 14px; margin: 0 0 6px; }
    .legend-card.generous h3 { color: #2e7d32; }
    .legend-card.limited h3 { color: #e65100; }
    .legend-card.paid h3 { color: #616161; }
    .legend-card p { color: var(--ai-text-muted); margin: 0; font-size: 13px; line-height: 1.5; }
    .legend-card .example { color: var(--ai-text-faint); font-size: 12px; margin-top: 6px; font-style: italic; }
    .legend-note { color: var(--ai-text-faint); font-size: 12px; font-style: italic; margin-top: 12px; }
  `]
})
export class FreeTiersComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly compareService = inject(CompareService);
  loading = signal(true);
  error = signal('');
  data = signal<FreeTierComparison[]>([]);
  filteredData = signal<FreeTierComparison[]>([]);
  sortBy = signal<string>('providerName');
  filter = signal<string>('all');
  displayedColumns = [
    'providerName',
    'modelName',
    'freeTierAvailability',
    'freeTierLimit',
    'contextWindow',
    'inputPrice',
    'outputPrice',
    'lastUpdated',
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.data.set([
      { providerSlug: 'google', providerName: 'Google', modelSlug: 'gemini-2.0-flash', modelName: 'Gemini 2.0 Flash', freeTierLimit: '15 req/sec, 1M tokens/day', freeTierUnits: 'tokens/day', inputPrice: 0.07, outputPrice: 0.35, contextWindow: 1000000, freeTierAvailability: 'generous', lastUpdated: '2d ago' },
      { providerSlug: 'anthropic', providerName: 'Anthropic', modelSlug: 'claude-3-5-haiku', modelName: 'Claude 3.5 Haiku', freeTierLimit: 'Limited requests/min', freeTierUnits: 'requests/min', inputPrice: 0.25, outputPrice: 1.25, contextWindow: 200000, freeTierAvailability: 'limited', lastUpdated: '3d ago' },
      { providerSlug: 'openai', providerName: 'OpenAI', modelSlug: 'gpt-4o-mini', modelName: 'GPT-4o Mini', freeTierLimit: 'Limited on free plan', freeTierUnits: 'requests/month', inputPrice: 0.15, outputPrice: 0.60, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: '1d ago' },
      { providerSlug: 'meta', providerName: 'Meta (via Together)', modelSlug: 'llama-3.3-70b', modelName: 'Llama 3.3 70B', freeTierLimit: 'Trial credits only', freeTierUnits: 'credits', inputPrice: 0.50, outputPrice: 0.70, contextWindow: 128000, freeTierAvailability: 'none', lastUpdated: '4d ago' },
      { providerSlug: 'mistral', providerName: 'Mistral AI', modelSlug: 'mistral-large', modelName: 'Mistral Large', freeTierLimit: 'Free tier with limits', freeTierUnits: 'tokens/day', inputPrice: 2.00, outputPrice: 6.00, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: '5d ago' },
      { providerSlug: 'cohere', providerName: 'Cohere', modelSlug: 'command-r', modelName: 'Command R', freeTierLimit: 'Limited API access', freeTierUnits: 'requests/month', inputPrice: 0.50, outputPrice: 1.50, contextWindow: 128000, freeTierAvailability: 'limited', lastUpdated: '2d ago' },
      { providerSlug: 'microsoft', providerName: 'Microsoft (Azure)', modelSlug: 'gpt-4o', modelName: 'GPT-4o (Azure)', freeTierLimit: 'Azure free account credits', freeTierUnits: 'credits', inputPrice: 2.50, outputPrice: 10.00, contextWindow: 128000, freeTierAvailability: 'none', lastUpdated: '3d ago' },
    ]);
    this.applyFilter();
    this.loading.set(false);
  }

  applyFilter() {
    const f = this.filter();
    let result = this.data();
    if (f !== 'all') {
      if (f === 'generous') result = result.filter(d => d.freeTierAvailability === 'generous');
      else if (f === 'limited') result = result.filter(d => d.freeTierAvailability === 'limited');
      else if (f === 'none') result = result.filter(d => d.freeTierAvailability === 'none');
    }
    this.filteredData.set(result);
  }

  sortData() {
    const sorted = [...this.filteredData()];
    const field = this.sortBy();
    sorted.sort((a, b) => {
      const av = a[field as keyof FreeTierComparison];
      const bv = b[field as keyof FreeTierComparison];
      if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv);
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;
      return 0;
    });
    this.filteredData.set(sorted);
  }

  formatContext(tokens: number): string {
    if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
    if (tokens >= 1000) return `${(tokens / 1000).toFixed(0)}K`;
    return tokens.toString();
  }

  selectRow(row: FreeTierComparison) {
    this.compareService.add({ id: row.modelSlug, type: 'model', name: row.modelName, slug: row.modelSlug });
  }
}
