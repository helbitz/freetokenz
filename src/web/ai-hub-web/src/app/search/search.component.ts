import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';

interface SearchResult {
  modelId: string;
  modelSlug: string;
  modelName: string;
  modelDeveloper: string | null;
  modelModalities: string | null;
  modelContextWindow: number | null;
  modelParametersB: number | null;
  lastVerifiedUtc: string | null;
}

interface SearchResponse {
  items: SearchResult[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Component({
  selector: 'ai-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatChipsModule],
  template: `
    <h2>Search & Discovery</h2>
    <p class="subtitle">Find models by name, developer, family, or features (§33).</p>

    <div class="search-bar">
      <mat-form-field appearance="outline" class="query-field">
        <mat-icon matPrefix>search</mat-icon>
        <input matInput [(ngModel)]="query" (keyup.enter)="runSearch()" placeholder="Search models..." />
      </mat-form-field>
      <button mat-flat-button color="primary" (click)="runSearch()">Search</button>
    </div>

    <div class="search-bar nl-bar">
      <mat-form-field appearance="outline" class="query-field">
        <mat-icon matPrefix>chat</mat-icon>
        <textarea matInput [(ngModel)]="naturalLanguage" (keyup.enter)="runNlSearch()" placeholder="Ask naturally... e.g. 'I have two 3090s, 64GB RAM, want a coding model with long context'" rows="2"></textarea>
      </mat-form-field>
      <button mat-flat-button color="accent" (click)="runNlSearch()">Ask</button>
    </div>

    <ng-container *ngIf="parsedIntent().length > 0">
      <div class="intent-display">
        <span class="intent-label">Searching for:</span>
        <mat-chip-grid>
          <mat-chip *ngFor="let part of parsedIntent()">{{ part }}</mat-chip>
        </mat-chip-grid>
      </div>
    </ng-container>

    <div class="layout">
      <aside class="filters">
        <h3>Filters</h3>

        <div class="filter-group">
          <label class="filter-label">Context window</label>
          <mat-form-field appearance="outline">
            <mat-select [(ngModel)]="minContext" (selectionChange)="runSearch()">
              <mat-option [value]="null">Any</mat-option>
              <mat-option [value]="4096">4K+</mat-option>
              <mat-option [value]="8192">8K+</mat-option>
              <mat-option [value]="32768">32K+</mat-option>
              <mat-option [value]="128000">128K+</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="filter-group">
          <mat-checkbox [(ngModel)]="hasApi" (change)="runSearch()">Free API available</mat-checkbox>
          <mat-checkbox [(ngModel)]="hasToolCalling" (change)="runSearch()">Tool calling</mat-checkbox>
          <mat-checkbox [(ngModel)]="hasVision" (change)="runSearch()">Vision</mat-checkbox>
        </div>

        <div class="filter-group">
          <label class="filter-label">Min requests/day</label>
          <mat-form-field appearance="outline">
            <input matInput type="number" [(ngModel)]="minRequestsPerDay" (ngModelChange)="runSearch()" placeholder="e.g. 100" />
          </mat-form-field>
        </div>
      </aside>

      <main class="results">
        <p *ngIf="loading() || nlLoading()" class="muted">Searching…</p>
        <p *ngIf="!loading() && !nlLoading() && results().length === 0" class="muted">No results found.</p>

        <div class="grid" *ngIf="results().length > 0">
          <a *ngFor="let r of results()" class="card" [routerLink]="['/discover/models', r.modelSlug]">
            <span class="name">{{ r.modelName }}</span>
            <span class="meta">{{ r.modelDeveloper }} · {{ r.modelParametersB ? (r.modelParametersB + 'B params') : '—' }}</span>
            <span class="meta">Context: {{ r.modelContextWindow ?? '—' }}</span>
            <span class="badges" *ngIf="r.modelModalities">
              <span class="badge" *ngFor="let mod of r.modelModalities.split(',')">{{ mod.trim() }}</span>
            </span>
          </a>
        </div>

        <nav class="pagination" *ngIf="totalPages() > 1">
          <button mat-stroked-button [disabled]="page() <= 1" (click)="go(page() - 1)">Previous</button>
          <span>Page {{ page() }} of {{ totalPages() }}</span>
          <button mat-stroked-button [disabled]="page() >= totalPages()" (click)="go(page() + 1)">Next</button>
        </nav>
      </main>
    </div>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .search-bar { display: flex; gap: 8px; margin-bottom: 16px; max-width: 600px; }
    .nl-bar { margin-bottom: 24px; max-width: 700px; }
    .query-field { flex: 1; }
    .intent-display { margin-bottom: 20px; padding: 10px 16px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .intent-label { font-size: 13px; font-weight: 600; color: var(--ai-text-muted); }
    .layout { display: grid; grid-template-columns: 240px 1fr; gap: 24px; }
    .filters { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); padding: 16px; height: fit-content; }
    .filters h3 { font-size: 15px; font-weight: 600; margin: 0 0 12px; }
    .filter-group { margin-bottom: 16px; }
    .filter-label { font-size: 12px; color: var(--ai-text-muted); display: block; margin-bottom: 4px; }
    .filter-group mat-checkbox { display: block; margin-bottom: 6px; }
    .results { min-width: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .card { display: flex; flex-direction: column; gap: 4px; padding: 14px; background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); text-decoration: none; color: inherit; }
    .card:hover { border-color: var(--ai-accent); }
    .name { font-weight: 600; font-size: 15px; }
    .meta { font-size: 12px; color: var(--ai-text-muted); }
    .badges { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 4px; }
    .badge { font-size: 10px; padding: 2px 8px; border-radius: 999px; background: var(--ai-accent-weak); color: var(--ai-accent); }
    .pagination { display: flex; gap: 12px; align-items: center; justify-content: center; margin-top: 20px; }
    .muted { color: var(--ai-text-muted); }
    textarea.mat-mdc-textarea { resize: vertical; }
  `]
})
export class SearchComponent implements OnInit {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  query = '';
  naturalLanguage = '';
  minContext: number | null = null;
  hasApi = false;
  hasToolCalling = false;
  hasVision = false;
  minRequestsPerDay: number | null = null;

  loading = signal(false);
  nlLoading = signal(false);
  results = signal<SearchResult[]>([]);
  page = signal(1);
  totalPages = signal(1);
  parsedIntent = signal<string[]>([]);

  ngOnInit() {
    const q = this.route.snapshot.queryParamMap.get('q');
    if (q) {
      this.query = q;
      this.runSearch();
    }
  }

  runSearch() {
    this.page.set(1);
    this.parsedIntent.set([]);
    this.executeSearch(false);
  }

  runNlSearch() {
    if (!this.naturalLanguage.trim()) return;
    this.page.set(1);
    this.parsedIntent.set([]);
    this.executeSearch(true);
  }

  go(p: number) {
    this.page.set(p);
    this.executeSearch(this.naturalLanguage.length > 0);
  }

  private executeSearch(isNl: boolean) {
    const loadingSignal = isNl ? this.nlLoading : this.loading;
    loadingSignal.set(true);
    const params: any = { page: this.page(), pageSize: 20 };
    if (this.query) params.query = this.query;
    if (isNl && this.naturalLanguage) params.naturalLanguage = this.naturalLanguage;
    if (this.minContext) params.minContext = this.minContext;
    if (this.hasApi) params.hasApi = true;
    if (this.hasToolCalling) params.hasToolCalling = true;
    if (this.hasVision) params.hasVision = true;
    if (this.minRequestsPerDay) params.minFreeRequestsPerDay = this.minRequestsPerDay;

    this.http.get<{ data: SearchResponse }>('/api/search', { params }).subscribe({
      next: res => {
        this.results.set(res.data.items);
        this.totalPages.set(res.data.totalPages);
        loadingSignal.set(false);
        // Parse intent from response if provided by backend
        // The backend could return the parsed intent; for now, parse locally
        if (isNl && this.naturalLanguage) {
          this.parseIntentLocal(this.naturalLanguage);
        }
      },
      error: () => { this.results.set([]); loadingSignal.set(false); }
    });
  }

  private parseIntentLocal(query: string) {
    const lower = query.toLowerCase();
    const intent: string[] = [];

    const gpuMatch = query.match(/(\d+)?\s*x?\s*(?:gpu)?\s*(?:rtx\s*)?(3090|4090|3080|4080|3070|4070|3060|4060|h100|a100)/i);
    if (gpuMatch) {
      const count = gpuMatch[1] ? parseInt(gpuMatch[1]) : 1;
      intent.push(`${count}× ${gpuMatch[2]}`);
    }

    if (/\bcoding\b|\bcode\b|programming/i.test(lower)) intent.push('coding');
    if (/\bagent\b|agentic/i.test(lower)) intent.push('agent');
    if (/\bvision\b|image\b|visual/i.test(lower)) intent.push('vision');
    if (/\blong\s*context|\d+k\s*context/i.test(lower)) intent.push('long context');
    if (/\bfree|don't.*spend|no cost/i.test(lower)) intent.push('free');

    const ctxMatch = query.match(/(\d+)\s*k\s*context/i);
    if (ctxMatch) intent.push(`${ctxMatch[1]}K context`);

    const vramMatch = query.match(/(\d+)\s*(?:gb|gib)\s*(?:ram|vram)/i);
    if (vramMatch) intent.push(`${vramMatch[1]}GB VRAM`);

    this.parsedIntent.set(intent.length > 0 ? intent : ['natural language query']);
  }
}
