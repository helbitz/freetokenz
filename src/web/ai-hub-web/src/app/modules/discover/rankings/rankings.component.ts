import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

export interface RankingList {
  id: string;
  name: string;
  description: string;
  refreshInterval: string;
  metric: string;
  link: string;
  open: boolean;
  active: boolean;
}

export interface ScoreCategory {
  name: string;
  explanation: string;
  items: RankingList[];
}

@Component({
  selector: 'ai-rankings',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule],
  template: `
    <header class="sec-head">
      <h1>Rankings</h1>
      <p class="sub">Transparent, dynamic rankings — models, providers, tools, and community benchmarks (§35, §36).</p>
      <div class="note">
        <mat-icon>trending_up</mat-icon>
        Rankings update automatically from live data. Each ranking shows its metric, source, and score breakdown.
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading rankings…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <p class="cat-desc">{{ c.explanation }}</p>
          <ul class="list" *ngIf="c.items.length">
            @for (r of c.items; track r.id) {
              <li class="rank-card">
                <div class="rank-head">
                  <span class="rank-name">{{ r.name }}</span>
                  <span class="rank-badge" [class.active]="r.active">
                    <mat-icon *ngIf="r.active">live_tv</mat-icon>
                    {{ r.active ? 'Live' : 'Preview' }}
                  </span>
                </div>
                <p class="rank-desc">{{ r.description }}</p>
                <div class="rank-meta">
                  <span class="meta-item">
                    <mat-icon>speed</mat-icon> {{ r.metric }}
                  </span>
                  <span class="meta-item">
                    <mat-icon>timer</mat-icon> {{ r.refreshInterval }}
                  </span>
                  <a [href]="r.link" target="_blank" rel="noopener" class="rank-link">View →</a>
                </div>
              </li>
            }
          </ul>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No rankings available yet.</p>

    <section class="score-section">
      <h2>How scores are calculated (§36)</h2>
      <p class="score-intro">Every ranking on this site uses a transparent scoring formula. You can see exactly how each rank is derived.</p>
      <div class="score-grid">
        <div class="score-card">
          <h3>Quality Score</h3>
          <ul>
            <li>Benchmark performance (weighted 40%)</li>
            <li>Human preference votes (30%)</li>
            <li>Task-specific evaluations (30%)</li>
          </ul>
        </div>
        <div class="score-card">
          <h3>Value Score</h3>
          <ul>
            <li>Price per 1M tokens (40%)</li>
            <li>Free tier generosity (30%)</li>
            <li>Context window / capability ratio (30%)</li>
          </ul>
        </div>
        <div class="score-card">
          <h3>Reliability Score</h3>
          <ul>
            <li>Uptime / availability data (40%)</li>
            <li>Response consistency (30%)</li>
            <li>Community-reported issues (30%)</li>
          </ul>
        </div>
        <div class="score-card">
          <h3>Freshness Score</h3>
          <ul>
            <li>Last updated timestamp (50%)</li>
            <li>Data source recency (30%)</li>
            <li>Change frequency (20%)</li>
          </ul>
        </div>
      </div>
      <p class="score-note">Scores are normalized 0–100. Weightings are configurable and disclosed per ranking.</p>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .note { display: flex; gap: 8px; align-items: flex-start; color: var(--ai-text-muted);
      background: var(--ai-surface); border: var(--ai-border); padding: 12px 16px; border-radius: var(--ai-radius);
      margin-top: 16px; font-size: 14px; }
    .note mat-icon { color: var(--ai-accent); }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .grid { display: grid; gap: 24px; }
    .cat { margin-bottom: 8px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 4px; }
    .cat-desc { color: var(--ai-text-muted); margin: 0 0 14px; font-size: 14px; }
    .list { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
    .rank-card { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; }
    .rank-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .rank-name { font-weight: 600; font-size: 15px; }
    .rank-badge { font-size: 11px; padding: 2px 8px; border-radius: 10px; background: var(--ai-surface-elevated);
      color: var(--ai-text-muted); display: inline-flex; align-items: center; gap: 4px; }
    .rank-badge.active { color: var(--ai-accent); background: var(--ai-accent-subtle); }
    .rank-desc { color: var(--ai-text-muted); margin: 0 0 10px; font-size: 13px; line-height: 1.5; }
    .rank-meta { display: flex; gap: 16px; align-items: center; font-size: 13px; color: var(--ai-text-faint);
      flex-wrap: wrap; }
    .meta-item { display: flex; align-items: center; gap: 4px; }
    .meta-item mat-icon { font-size: 14px; }
    .rank-link { margin-left: auto; color: var(--ai-accent); text-decoration: none; font-size: 13px; }
    .rank-link:hover { text-decoration: underline; }
    .score-section { margin-top: 48px; padding-top: 24px; border-top: var(--ai-border); }
    .score-section h2 { font-size: 22px; letter-spacing: -0.02em; margin: 0 0 8px; }
    .score-intro { color: var(--ai-text-muted); margin: 0 0 20px; }
    .score-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .score-card { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; }
    .score-card h3 { font-size: 14px; margin: 0 0 10px; color: var(--ai-text); }
    .score-card ul { margin: 0; padding-left: 18px; font-size: 13px; color: var(--ai-text-muted); }
    .score-card li { margin-bottom: 4px; }
    .score-note { color: var(--ai-text-faint); font-size: 12px; margin-top: 12px; font-style: italic; }
  `]
})
export class RankingsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  categories = signal<ScoreCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.http.get<{ data: ScoreCategory[] }>("/api/rankings").subscribe({ next: (res: { data: ScoreCategory[] }) => { this.categories.set(res.data); this.loading.set(false); }, error: () => { this.loading.set(false); } });
  }
}
