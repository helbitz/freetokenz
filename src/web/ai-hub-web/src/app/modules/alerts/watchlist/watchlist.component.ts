import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from "@angular/material/select";
import { MatTooltipModule } from "@angular/material/tooltip";

export interface WatchlistItem {
  id: string;
  name: string;
  kind: 'model' | 'provider' | 'free-tier';
  modelSlug?: string;
  providerSlug?: string;
  providerName?: string;
  reason: string;
  addedAt: string;
  notifyPriceChanges: boolean;
  notifyAvailability: boolean;
  notifyFreeTierChanges: boolean;
  lastChecked: string;
  status: 'ok' | 'warning' | 'critical' | 'unknown';
  statusMessage?: string;
}

@Component({
  selector: 'ai-watchlist',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <header class="sec-head">
      <h1>Watchlist</h1>
      <p class="sub">Monitor specific models, providers, and free tiers — get alerted on changes (§14, §31).</p>
      @if (items().length) {
        <div class="watch-summary">
          @for (item of statusCounts(); track item.status) {
            <div class="ws-pill {{ item.status }}">
              <span>{{ item.count }}</span>
              <span>{{ item.status }}</span>
            </div>
          }
        </div>
      }
    </header>

    <div class="watch-header-row">
      <div class="watch-stats">
        <div class="ws-stat">
          <span class="ws-num">{{ items().length }}</span>
          <span class="ws-label">Items on watchlist</span>
        </div>
        <div class="ws-stat">
          <span class="ws-num">{{ last24hChanges() }}</span>
          <span class="ws-label">Changes in last 24h</span>
        </div>
      </div>
      <button mat-flat-button color="primary" routerLink="/alerts/watchlist/write">
        <mat-icon>add</mat-icon> Add to Watchlist
      </button>
    </div>

    <div class="filters">
      <mat-form-field appearance="outline" style="width:200px">
        <mat-label>Kind</mat-label>
        <mat-select [value]="filter.kind" (selectionChange)="filter = { ...filter, kind: $event.value }">
          <mat-option value="all">All kinds</mat-option>
          <mat-option value="model">Models</mat-option>
          <mat-option value="provider">Providers</mat-option>
          <mat-option value="free-tier">Free tiers</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Status</mat-label>
        <mat-select [value]="filter.status" (selectionChange)="filter = { ...filter, status: $event.value }">
          <mat-option value="all">All statuses</mat-option>
          <mat-option value="ok">OK</mat-option>
          <mat-option value="warning">Warning</mat-option>
          <mat-option value="critical">Critical</mat-option>
          <mat-option value="unknown">Unknown</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    @if (filteredItems().length) {
      <div class="watch-grid">
        @for (item of filteredItems(); track item.id) {
        <div class="watch-card" [class]="item.status" [class.inactive]="!item.notifyPriceChanges && !item.notifyAvailability && !item.notifyFreeTierChanges">
          <div class="watch-icon">
            <mat-icon>{{ item.kind === 'model' ? 'smart_toy' : item.kind === 'provider' ? 'company' : 'free_breakfast' }}</mat-icon>
          </div>
          <div class="watch-body">
            <div class="watch-header">
              @if (item.kind === 'model' && item.modelSlug) {
                <a [routerLink]="['/discover/models', item.modelSlug]" class="watch-name">{{ item.name }}</a>
              } @else {
                <span class="watch-name">{{ item.name }}</span>
              }
              <span class="watch-status-badge" [class]="item.status">{{ item.status }}</span>
            </div>
            <p class="watch-reason">{{ item.reason }}</p>
            <div class="watch-meta">
              <span class="watch-added">Added {{ item.addedAt }}</span>
              <span class="watch-checked">Last check: {{ item.lastChecked }}</span>
            </div>
            <div class="watch-notifications">
              <label class="notif-toggle">
                <input type="checkbox" [checked]="item.notifyPriceChanges" (change)="toggleNotify(item, 'price')">
                <span>Price changes</span>
              </label>
              <label class="notif-toggle">
                <input type="checkbox" [checked]="item.notifyAvailability" (change)="toggleNotify(item, 'availability')">
                <span>Availability</span>
              </label>
              @if (item.kind !== 'model') {
                <label class="notif-toggle">
                  <input type="checkbox" [checked]="item.notifyFreeTierChanges" (change)="toggleNotify(item, 'free-tier')">
                  <span>Free tier changes</span>
                </label>
              }
            </div>
            @if (item.statusMessage) {
              <div class="watch-status-msg" [class]="item.status">
                <mat-icon>{{ item.status === 'critical' ? 'warning' : item.status === 'warning' ? 'info' : 'check_circle' }}</mat-icon>
                {{ item.statusMessage }}
              </div>
            }
          </div>
          <div class="watch-actions">
            <button mat-icon-button routerLink="/alerts/watchlist/{{ item.id }}/edit" matTooltip="Edit">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button routerLink="/alerts/watchlist/{{ item.id }}/history" matTooltip="History">
              <mat-icon>history</mat-icon>
            </button>
            <button mat-icon-button [matTooltip]="'Remove'" (click)="remove(item)">
              <mat-icon>delete</mat-icon>
            </button>
          </div>
        </div>
      }
    </div>
    }
    @if (!filteredItems().length) {
      <p class="empty-main">
        @if (items().length === 0) {
          Your watchlist is empty. Add models, providers, or free tiers to start monitoring.
        } @else {
          No items match the current filter.
        }
      </p>
    }

    <section class="quick-add-section">
      <h2>Quick Watch</h2>
      <p class="quick-add-intro">Quickly add popular models and providers to your watchlist.</p>
      <div class="quick-add-grid">
        @for (quick of quickWatch; track quick.id) {
          <button class="quick-add-btn" (click)="quickAdd(quick)">
            <mat-icon>{{ quick.kind === 'model' ? 'smart_toy' : quick.kind === 'provider' ? 'company' : 'free_breakfast' }}</mat-icon>
            <span>{{ quick.name }}</span>
          </button>
        }
      </div>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .watch-summary { display: flex; gap: 8px; }
    .ws-pill { display: flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px;
      font-size: 13px; font-weight: 500; }
    .ws-pill.ok { background: #e8f5e9; color: #2e7d32; }
    .ws-pill.warning { background: #fff3e0; color: #e65100; }
    .ws-pill.critical { background: #fce4ec; color: #b71c1c; }
    .ws-pill.unknown { background: #f5f5f5; color: #9e9e9e; }
    .watch-header-row { display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 16px; flex-wrap: wrap; gap: 12px; }
    .watch-stats { display: flex; gap: 24px; }
    .ws-stat { display: flex; flex-direction: column; }
    .ws-num { font-size: 28px; font-weight: 700; color: var(--ai-text); line-height: 1; }
    .ws-label { font-size: 12px; color: var(--ai-text-muted); text-transform: uppercase;
      letter-spacing: 0.04em; }
    .filters { display: flex; gap: 12px; margin-bottom: 20px; align-items: center; flex-wrap: wrap; }
    .watch-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; margin-bottom: 32px; }
    .watch-card { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; display: flex; gap: 12px; position: relative; }
    .watch-card.warning { border-left: 3px solid #e65100; }
    .watch-card.critical { border-left: 3px solid #b71c1c; }
    .watch-card.unknown { border-left: 3px solid #9e9e9e; }
    .watch-card.ok { border-left: 3px solid #4caf50; }
    .watch-card.inactive { opacity: 0.6; }
    .watch-icon { width: 40px; height: 40px; border-radius: 8px; background: var(--ai-surface-elevated);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .watch-icon mat-icon { font-size: 24px; color: var(--ai-text-muted); }
    .watch-body { flex: 1; min-width: 0; }
    .watch-header { display: flex; justify-content: space-between; align-items: flex-start;
      margin-bottom: 4px; gap: 8px; }
    .watch-name { display: block; font-weight: 600; color: var(--ai-text); text-decoration: none;
      font-size: 14px; }
    .watch-name:hover { color: var(--ai-accent); }
    .watch-status-badge { font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em;
      font-weight: 700; padding: 2px 6px; border-radius: 4px; flex-shrink: 0; }
    .watch-status-badge.ok { background: #e8f5e9; color: #2e7d32; }
    .watch-status-badge.warning { background: #fff3e0; color: #e65100; }
    .watch-status-badge.critical { background: #fce4ec; color: #b71c1c; }
    .watch-status-badge.unknown { background: #f5f5f5; color: #9e9e9e; }
    .watch-reason { color: var(--ai-text-muted); margin: 0 0 6px; font-size: 13px; line-height: 1.4; }
    .watch-meta { display: flex; gap: 10px; font-size: 11px; color: var(--ai-text-faint); flex-wrap: wrap; }
    .watch-notifications { display: flex; flex-direction: column; gap: 4px; margin-top: 8px;
      padding-top: 8px; border-top: var(--ai-border-subtle); }
    .notif-toggle { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ai-text-muted);
      cursor: pointer; }
    .notif-toggle input { accent-color: var(--ai-accent); }
    .watch-status-msg { display: flex; align-items: center; gap: 6px; margin-top: 6px;
      font-size: 12px; padding: 6px 8px; border-radius: 4px; }
    .watch-status-msg.critical { background: #fce4ec; color: #b71c1c; }
    .watch-status-msg.warning { background: #fff3e0; color: #e65100; }
    .watch-actions { position: absolute; top: 14px; right: 14px; display: flex; gap: 2px; opacity: 0;
      transition: opacity 0.15s; }
    .watch-card:hover .watch-actions { opacity: 1; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .quick-add-section { padding: 20px; background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); }
    .quick-add-section h2 { font-size: 20px; margin: 0 0 4px; }
    .quick-add-intro { color: var(--ai-text-muted); margin: 0 0 14px; }
    .quick-add-grid { display: flex; flex-wrap: wrap; gap: 8px; }
    .quick-add-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px;
      background: var(--ai-surface-elevated); border: var(--ai-border); border-radius: var(--ai-radius);
      color: var(--ai-text); font-size: 13px; cursor: pointer; transition: border-color 0.15s; }
    .quick-add-btn:hover { border-color: var(--ai-accent); color: var(--ai-accent); }
    .quick-add-btn mat-icon { font-size: 18px; }
  `]
})
export class WatchlistComponent implements OnInit {
  loading = signal(true);
  error = signal('');
  items = signal<WatchlistItem[]>([]);
  filter = { kind: 'all', status: 'all' };

  get filteredItems() { return () => {
    let result = this.items();
    if (this.filter.kind !== 'all') result = result.filter(i => i.kind === this.filter.kind);
    if (this.filter.status !== 'all') result = result.filter(i => i.status === this.filter.status);
    return result.sort((a, b) => {
      const order = { critical: 0, warning: 1, unknown: 2, ok: 3 };
      return (order[a.status] ?? 4) - (order[b.status] ?? 4);
    });
  }; }

  get statusCounts() { return () => {
    const counts: Record<string, number> = { ok: 0, warning: 0, critical: 0, unknown: 0 };
    this.items().forEach(i => counts[i.status]++);
    return Object.entries(counts).filter(([, c]) => c > 0).map(([status, count]) => ({ status, count }));
  }; }

  get last24hChanges() { return () => this.items().filter(i => i.status !== 'ok').length; }

  quickWatch = [
    { id: 'q1', name: 'GPT-4o Mini', kind: 'model' as const, modelSlug: 'gpt-4o-mini' },
    { id: 'q2', name: 'Claude 3.5 Haiku', kind: 'model' as const, modelSlug: 'claude-3-5-haiku' },
    { id: 'q3', name: 'Gemini 2.0 Flash', kind: 'model' as const, modelSlug: 'gemini-2.0-flash' },
    { id: 'q4', name: 'DeepSeek R1', kind: 'model' as const, modelSlug: 'deepseek-r1' },
    { id: 'q5', name: 'OpenAI', kind: 'provider' as const, providerSlug: 'openai', providerName: 'OpenAI' },
    { id: 'q6', name: 'Free Tier: GPT-4o Mini', kind: 'free-tier' as const, modelSlug: 'gpt-4o-mini', providerSlug: 'openai', providerName: 'OpenAI', reason: 'Monitor free tier availability and limits' },
  ];

  ngOnInit() { this.load(); }

  load() {
    // The watchlist is the signed-in user's data (GET/POST /api/community/watchlists,
    // session-keyed). DTO wiring is the follow-up — no fabricated placeholder rows.
    this.loading.set(true);
    this.error.set('');
    this.items.set([]);
    this.loading.set(false);
  }

  toggleNotify(item: WatchlistItem, kind: 'price' | 'availability' | 'free-tier') {
    const key = kind === 'price' ? 'notifyPriceChanges' : kind === 'availability' ? 'notifyAvailability' : 'notifyFreeTierChanges';
    this.items.update(items => items.map(i => i.id === item.id ? { ...i, [key]: !i[key as keyof WatchlistItem] } : i));
  }

  remove(item: WatchlistItem) {
    if (confirm(`Remove "${item.name}" from watchlist?`)) {
      this.items.update(items => items.filter(i => i.id !== item.id));
    }
  }

  quickAdd(item: { name: string; kind: string; modelSlug?: string; providerSlug?: string }) {
    const existing = this.items().find(i => i.modelSlug === item.modelSlug || i.providerSlug === item.providerSlug);
    if (existing) {
      alert(`"${item.name}" is already on your watchlist.`);
      return;
    }
    this.items.update(items => [{
      id: 'w' + Date.now(),
      name: item.name,
      kind: item.kind as WatchlistItem['kind'],
      modelSlug: item.modelSlug,
      providerSlug: item.providerSlug,
      reason: `Added via quick watch`,
      addedAt: 'Just now',
      notifyPriceChanges: false,
      notifyAvailability: false,
      notifyFreeTierChanges: item.kind !== 'model',
      lastChecked: 'Just now',
      status: 'unknown'
    }, ...items]);
  }
}
