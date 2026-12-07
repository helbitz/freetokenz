import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from "@angular/material/select";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CompareService } from '../../../core/compare.service';
import { StatusBadge } from '../../../shared/components/status-badge.component';


export interface ModelComparison {
  slug: string;
  name: string;
  providerSlug: string;
  providerName: string;
  contextWindow: number;
  maxTokens: number;
  inputPrice: number;
  outputPrice: number;
  qualityScore: number;
  valueScore: number;
  apiCompatible: boolean;
  freeTierAvailable: boolean;
  lastUpdated: string;
}

@Component({
  selector: 'ai-models-compare',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatTooltipModule,
    MatTableModule, MatSortModule, MatSelectModule, StatusBadge, MatFormFieldModule, MatInputModule, MatProgressBarModule],
  template: `
    <header class="sec-head">
      <h1>Model Comparison</h1>
      <p class="sub">Compare models side-by-side across providers — quality, price, context, and features (§9, §35).</p>
      <div class="controls">
        <mat-form-field appearance="outline" style="width:180px">
          <mat-label>Sort by</mat-label>
          <mat-select [value]="sortBy()" (selectionChange)="sortBy.set($event.value); sortData()">
            <mat-option value="name">Name</mat-option>
            <mat-option value="qualityScore">Quality</mat-option>
            <mat-option value="valueScore">Value</mat-option>
            <mat-option value="contextWindow">Context</mat-option>
            <mat-option value="outputPrice">Price</mat-option>
            <mat-option value="providerName">Provider</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Filter</mat-label>
          <mat-select [value]="filter()" (selectionChange)="filter.set($event.value); applyFilter()">
            <mat-option value="all">All models</mat-option>
            <mat-option value="api">API compatible</mat-option>
            <mat-option value="free">Has free tier</mat-option>
            <mat-option value="local">Runs locally</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
    </header>

    <div class="compare-bar" *ngIf="compareService.selected().length">
      <span class="compare-label">
        <mat-icon>compare</mat-icon> Comparing {{ compareService.selected().length }} models
      </span>
      <div class="compare-chips">
        @for (slug of compareService.selected(); track slug) {
          <span class="compare-chip">
            {{ getModelName(slug) }}
            <button mat-icon-button (click)="compareService.toggle(slug)" matTooltip="Remove">
              <mat-icon>close</mat-icon>
            </button>
          </span>
        }
      </div>
      <button mat-stroked-button (click)="compareService.clear()">Clear all</button>
    </div>

    <p *ngIf="loading()" class="muted">Loading models…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="comparison-section" *ngIf="filteredData().length">
      <table mat-table [dataSource]="filteredData()" class="comparison-table">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Model</th>
          <td mat-cell *matCellDef="let row">
            <a [routerLink]="['/discover/models', row.slug]" class="model-link">{{ row.name }}</a>
            <span class="provider-name">{{ row.providerName }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="contextWindow">
          <th mat-header-cell *matHeaderCellDef>Context</th>
          <td mat-cell *matCellDef="let row">{{ formatNumber(row.contextWindow) }} tokens</td>
        </ng-container>

        <ng-container matColumnDef="maxTokens">
          <th mat-header-cell *matHeaderCellDef>Max Output</th>
          <td mat-cell *matCellDef="let row">{{ formatNumber(row.maxTokens) }} tokens</td>
        </ng-container>

        <ng-container matColumnDef="inputPrice">
          <th mat-header-cell *matHeaderCellDef>Input $/1M</th>
          <td mat-cell *matCellDef="let row">{{ row.inputPrice | currency:'USD':'symbol':'1.0-4' }}</td>
        </ng-container>

        <ng-container matColumnDef="outputPrice">
          <th mat-header-cell *matHeaderCellDef>Output $/1M</th>
          <td mat-cell *matCellDef="let row">{{ row.outputPrice | currency:'USD':'symbol':'1.0-4' }}</td>
        </ng-container>

        <ng-container matColumnDef="qualityScore">
          <th mat-header-cell *matHeaderCellDef>Quality</th>
          <td mat-cell *matCellDef="let row">
            <mat-progress-bar mode="determinate" [value]="row.qualityScore"></mat-progress-bar>
            <span class="score-label">{{ row.qualityScore }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="valueScore">
          <th mat-header-cell *matHeaderCellDef>Value</th>
          <td mat-cell *matCellDef="let row">
            <mat-progress-bar mode="determinate" [value]="row.valueScore"></mat-progress-bar>
            <span class="score-label">{{ row.valueScore }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="apiCompatible">
          <th mat-header-cell *matHeaderCellDef>API</th>
          <td mat-cell *matCellDef="let row">
            <ai-status-badge [kind]="row.apiCompatible ? 'api' : 'limited'" [label]="row.apiCompatible ? 'API' : 'Limited'"></ai-status-badge>
          </td>
        </ng-container>

        <ng-container matColumnDef="freeTierAvailable">
          <th mat-header-cell *matHeaderCellDef>Free</th>
          <td mat-cell *matCellDef="let row">
            @if (row.freeTierAvailable) {
              <ai-status-badge kind="free" label="Free tier"></ai-status-badge>
            } @else {
              <span class="muted">—</span>
            }
          </td>
        </ng-container>

        <ng-container matColumnDef="lastUpdated">
          <th mat-header-cell *matHeaderCellDef>Updated</th>
          <td mat-cell *matCellDef="let row">{{ row.lastUpdated }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button (click)="toggleSelect(row)" matTooltip="Compare">
              <mat-icon>{{ isSelected(row) ? 'check_circle' : 'add_circle_outline' }}</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="comparison-row"
          [class.selected]="isSelected(row.slug)"
          (click)="toggleSelect(row)"></tr>
      </table>
    </div>

    <p *ngIf="!filteredData().length && !loading()" class="empty-main">No models match the current filter.</p>

    <section class="compare-results" *ngIf="compareService.selected().length >= 2">
      <h2>Side-by-Side Comparison</h2>
      <div class="compare-grid">
        @for (slug of compareService.selected(); track slug) {
          @if (getModel(slug); as model) {
            <div class="compare-card">
              <h3>{{ model.name }}</h3>
              <p class="provider">{{ model.providerName }}</p>
              <div class="compare-features">
                <div class="feature">
                  <span class="feature-label">Context</span>
                  <span class="feature-value">{{ formatNumber(model.contextWindow) }} tokens</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Max Output</span>
                  <span class="feature-value">{{ formatNumber(model.maxTokens) }} tokens</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Input</span>
                  <span class="feature-value">{{ model.inputPrice | currency:'USD':'symbol':'1.0-4' }}/1M</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Output</span>
                  <span class="feature-value">{{ model.outputPrice | currency:'USD':'symbol':'1.0-4' }}/1M</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Quality Score</span>
                  <span class="feature-value">{{ model.qualityScore }}/100</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Value Score</span>
                  <span class="feature-value">{{ model.valueScore }}/100</span>
                </div>
                <div class="feature">
                  <span class="feature-label">API</span>
                  <span class="feature-value">{{ model.apiCompatible ? 'Yes' : 'No' }}</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Free Tier</span>
                  <span class="feature-value">{{ model.freeTierAvailable ? 'Yes' : 'No' }}</span>
                </div>
              </div>
              <a [routerLink]="['/discover/models', model.slug]" class="compare-detail-link">
                View details →
              </a>
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .controls { display: flex; gap: 12px; align-items: flex-start; }
    .compare-bar { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--ai-accent-weak);
      border: 1px solid var(--ai-accent); border-radius: var(--ai-radius); margin-bottom: 20px; flex-wrap: wrap; }
    .compare-label { display: flex; align-items: center; gap: 6px; color: var(--ai-accent); font-weight: 600; font-size: 14px; white-space: nowrap; }
    .compare-chips { display: flex; gap: 8px; flex-wrap: wrap; }
    .compare-chip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); font-size: 13px; }
    .compare-chip button { margin-left: 4px; }
    .comparison-section { background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); overflow: hidden; margin-bottom: 32px; }
    .comparison-table { width: 100%; }
    .comparison-table th { background: var(--ai-surface-elevated); font-size: 12px; text-transform: uppercase;
      letter-spacing: 0.04em; color: var(--ai-text-muted); font-weight: 500; padding: 10px 12px; }
    .comparison-table td { padding: 10px 12px; border-bottom: var(--ai-border-subtle); font-size: 13px; vertical-align: middle; }
    .comparison-row { cursor: pointer; transition: background 0.15s; }
    .comparison-row:hover { background: var(--ai-surface-elevated); }
    .comparison-row.selected { background: var(--ai-accent-weak); }
    .model-link { display: block; color: var(--ai-text); text-decoration: none; font-weight: 600; font-size: 14px; }
    .model-link:hover { color: var(--ai-accent); }
    .provider-name { display: block; color: var(--ai-text-faint); font-size: 11px; text-transform: capitalize; margin-top: 2px; }
    .score-label { font-size: 12px; font-weight: 600; color: var(--ai-text); margin-left: 6px; font-variant-numeric: tabular-nums; }
    mat-progress-bar { width: 60px; margin-right: 6px; }
    .muted { color: var(--ai-text-faint); }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .compare-results { margin-top: 32px; padding: 20px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); }
    .compare-results h2 { font-size: 22px; margin: 0 0 16px; }
    .compare-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; }
    .compare-card { background: var(--ai-surface-elevated); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; }
    .compare-card h3 { font-size: 15px; margin: 0 0 2px; color: var(--ai-text); }
    .compare-card .provider { color: var(--ai-text-faint); font-size: 12px; text-transform: capitalize; margin-bottom: 12px; }
    .compare-features { display: grid; gap: 6px; }
    .feature { display: flex; justify-content: space-between; align-items: center; font-size: 13px; padding: 4px 0;
      border-bottom: var(--ai-border-subtle); }
    .feature:last-child { border-bottom: none; }
    .feature-label { color: var(--ai-text-muted); }
    .feature-value { color: var(--ai-text); font-weight: 500; font-variant-numeric: tabular-nums; }
    .compare-detail-link { display: block; margin-top: 10px; color: var(--ai-accent); text-decoration: none;
      font-size: 13px; text-align: center; }
    .compare-detail-link:hover { text-decoration: underline; }
  `]
})
export class ModelsCompareComponent implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly compareService = inject(CompareService);
  loading = signal(true);
  error = signal('');
  data = signal<ModelComparison[]>([]);
  filteredData = signal<ModelComparison[]>([]);
  sortBy = signal<string>('name');
  filter = signal<string>('all');
  displayedColumns = ['name', 'contextWindow', 'maxTokens', 'inputPrice', 'outputPrice',
    'qualityScore', 'valueScore', 'apiCompatible', 'freeTierAvailable', 'lastUpdated', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.data.set([
      { slug: 'gpt-4o', name: 'GPT-4o', providerSlug: 'openai', providerName: 'OpenAI', contextWindow: 128000, maxTokens: 16384, inputPrice: 2.50, outputPrice: 10.00, qualityScore: 92, valueScore: 65, apiCompatible: true, freeTierAvailable: false, lastUpdated: '1d ago' },
      { slug: 'gpt-4o-mini', name: 'GPT-4o Mini', providerSlug: 'openai', providerName: 'OpenAI', contextWindow: 128000, maxTokens: 16384, inputPrice: 0.15, outputPrice: 0.60, qualityScore: 78, valueScore: 88, apiCompatible: true, freeTierAvailable: true, lastUpdated: '1d ago' },
      { slug: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', providerSlug: 'anthropic', providerName: 'Anthropic', contextWindow: 200000, maxTokens: 8192, inputPrice: 3.00, outputPrice: 15.00, qualityScore: 95, valueScore: 70, apiCompatible: true, freeTierAvailable: false, lastUpdated: '2d ago' },
      { slug: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku', providerSlug: 'anthropic', providerName: 'Anthropic', contextWindow: 200000, maxTokens: 8192, inputPrice: 0.25, outputPrice: 1.25, qualityScore: 88, valueScore: 92, apiCompatible: true, freeTierAvailable: true, lastUpdated: '3d ago' },
      { slug: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', providerSlug: 'google', providerName: 'Google', contextWindow: 1000000, maxTokens: 8192, inputPrice: 0.07, outputPrice: 0.35, qualityScore: 85, valueScore: 95, apiCompatible: true, freeTierAvailable: true, lastUpdated: '2d ago' },
      { slug: 'gemini-2.0-pro', name: 'Gemini 2.0 Pro', providerSlug: 'google', providerName: 'Google', contextWindow: 2000000, maxTokens: 8192, inputPrice: 1.50, outputPrice: 7.50, qualityScore: 94, valueScore: 85, apiCompatible: true, freeTierAvailable: false, lastUpdated: '4d ago' },
      { slug: 'llama-3.3-70b', name: 'Llama 3.3 70B', providerSlug: 'meta', providerName: 'Meta (via Together)', contextWindow: 128000, maxTokens: 8192, inputPrice: 0.50, outputPrice: 0.70, qualityScore: 87, valueScore: 90, apiCompatible: true, freeTierAvailable: false, lastUpdated: '3d ago' },
      { slug: 'deepseek-r1', name: 'DeepSeek R1', providerSlug: 'deepseek', providerName: 'DeepSeek', contextWindow: 128000, maxTokens: 8192, inputPrice: 0.55, outputPrice: 2.19, qualityScore: 93, valueScore: 94, apiCompatible: true, freeTierAvailable: true, lastUpdated: '5d ago' },
      { slug: 'qwen2.5-72b', name: 'Qwen 2.5 72B', providerSlug: 'alibaba', providerName: 'Alibaba (via DashScope)', contextWindow: 128000, maxTokens: 8192, inputPrice: 0.29, outputPrice: 0.94, qualityScore: 86, valueScore: 93, apiCompatible: true, freeTierAvailable: true, lastUpdated: '2d ago' },
      { slug: 'mistral-large', name: 'Mistral Large', providerSlug: 'mistral', providerName: 'Mistral AI', contextWindow: 128000, maxTokens: 8192, inputPrice: 2.00, outputPrice: 6.00, qualityScore: 84, valueScore: 72, apiCompatible: true, freeTierAvailable: true, lastUpdated: '6d ago' },
    ]);
    this.applyFilter();
    this.loading.set(false);
  }

  applyFilter() {
    const f = this.filter();
    let result = this.data();
    if (f === 'api') result = result.filter(d => d.apiCompatible);
    else if (f === 'free') result = result.filter(d => d.freeTierAvailable);
    else if (f === 'local') result = result.filter(d => !d.apiCompatible);
    this.filteredData.set([...result]);
  }

  sortData() {
    const sorted = [...this.filteredData()];
    const field = this.sortBy();
    if (field === 'name' || field === 'providerName') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => (a[field as keyof ModelComparison] as number) - (b[field as keyof ModelComparison] as number));
    }
    this.filteredData.set(sorted);
  }

  formatNumber(n: number): string {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
    return n.toString();
  }

  isSelected(slug: string): boolean { return this.compareService.selected().includes(slug); }
  toggleSelect(row: ModelComparison) { this.compareService.toggle(row.slug); }
  getModel(slug: string): ModelComparison | undefined { return this.data().find(d => d.slug === slug); }
  getModelName(slug: string): string { return this.getModel(slug)?.name ?? slug; }
}
