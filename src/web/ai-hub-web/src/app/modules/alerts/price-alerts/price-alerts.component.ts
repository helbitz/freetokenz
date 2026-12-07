import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from "@angular/material/select";
import { MatTooltipModule } from "@angular/material/tooltip";

export interface PriceAlertRule {
  id: string;
  name: string;
  modelSlug: string;
  modelName: string;
  providerSlug: string;
  providerName: string;
  targetPrice: number;
  currentPrice: number;
  direction: 'below' | 'above';
  active: boolean;
  lastChecked: string;
  triggered: boolean;
  createdAt: string;
}

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export interface PriceAlertByModel {
  modelSlug: string;
  modelName: string;
  providerSlug: string;
  providerName: string;
  currentPrice: number;
  changePercent: number;
  history: PriceHistoryPoint[];
  alerts: PriceAlertRule[];
}

@Component({
  selector: 'ai-price-alerts',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatTooltipModule,
    MatInputModule, MatFormFieldModule, MatSelectModule],
  template: `
    <header class="sec-head">
      <h1>Price Alerts</h1>
      <p class="sub">Get notified when API prices drop or rise above your target thresholds (§14, §55).</p>
    </header>

    <div class="two-col">
      <section class="alerts-section">
        <h2>Your Price Alerts</h2>
        <p class="section-intro">Models you're watching for price changes. We'll notify you when prices cross your thresholds.</p>

        <div class="alerts-actions">
          <button mat-flat-button color="primary" routerLink="/alerts/price-alerts/write">
            <mat-icon>add</mat-icon> New Price Alert
          </button>
        </div>

        <div class="price-alerts-grid" *ngIf="rules().length">
          @for (rule of rules(); track rule.id) {
            <div class="price-alert-card" [class.active]="rule.active" [class.triggered]="rule.triggered">
              <div class="pa-header">
                <a [routerLink]="['/discover/models', rule.modelSlug]" class="pa-model">{{ rule.modelName }}</a>
                <span class="pa-provider">{{ rule.providerName }}</span>
              </div>
              <div class="pa-body">
                <div class="pa-threshold">
                  <span class="pa-label">Alert when price {{ rule.direction }}</span>
                  <span class="pa-value">{{ rule.targetPrice | currency:'USD':'symbol':'1.0-4' }}/1M tokens</span>
                </div>
                <div class="pa-current">
                  <span class="pa-label">Current:</span>
                  <span class="pa-current-value">{{ rule.currentPrice || '—' }}</span>
                </div>
              </div>
              <div class="pa-footer">
                <span class="pa-status" [class.active]="rule.active" [class.inactive]="!rule.active">
                  {{ rule.active ? 'Active' : 'Paused' }}
                </span>
                <span class="pa-triggered" *ngIf="rule.triggered">
                  <mat-icon>notifications_active</mat-icon> Triggered
                </span>
                <span class="pa-checked">Last check: {{ rule.lastChecked }}</span>
                <div class="pa-actions">
                  <button mat-icon-button [matTooltip]="rule.active ? 'Pause' : 'Resume'" (click)="toggleRule(rule)">
                    <mat-icon>{{ rule.active ? 'pause_circle' : 'play_circle' }}</mat-icon>
                  </button>
                  <button mat-icon-button routerLink="/alerts/price-alerts/{{ rule.id }}/edit" matTooltip="Edit">
                    <mat-icon>edit</mat-icon>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
        <p *ngIf="!rules().length" class="empty">No price alerts. Set one up to track a model's price.</p>
      </section>

      <section class="price-trends-section">
        <h2>Recent Price Movements</h2>
        <p class="section-intro">Models with the most recent price changes across providers.</p>

        <div class="trend-list">
          @for (item of trends(); track item.modelSlug + item.providerSlug) {
            <div class="trend-item">
              <a [routerLink]="['/discover/models', item.modelSlug]" class="trend-model">{{ item.modelName }}</a>
              <span class="trend-provider">{{ item.providerName }}</span>
              <div class="trend-price-row">
                <div class="trend-price-label">Current</div>
                <div class="trend-price-value">{{ item.currentPrice | currency:'USD':'symbol':'1.0-4' }}/1M</div>
              </div>
              <div class="trend-change" [class.up]="item.changePercent > 0" [class.down]="item.changePercent < 0">
                @if (item.changePercent !== 0) {
                  {{ item.changePercent > 0 ? '+' : '' }}{{ item.changePercent | number:'1.1-1' }}%
                } @else {
                  —
                }
              </div>
              <div class="trend-mini-chart">
                <svg viewBox="0 0 100 24" class="mini-chart">
                  <polyline [attr.points]="getChartPoints(item.history)" fill="none"
                    [attr.stroke]="item.changePercent >= 0 ? '#4caf50' : '#f44336'"
                    stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>
                </svg>
              </div>
            </div>
          }
        </div>
        <p *ngIf="!trends().length" class="empty">No recent price movements.</p>
      </section>
    </div>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .two-col { display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; }
    .alerts-section, .price-trends-section { background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); padding: 20px; }
    .alerts-section h2, .price-trends-section h2 { font-size: 20px; margin: 0 0 4px; }
    .section-intro { color: var(--ai-text-muted); margin: 0 0 16px; font-size: 14px; }
    .alerts-actions { margin-bottom: 16px; }
    .price-alerts-grid { display: flex; flex-direction: column; gap: 10px; }
    .price-alert-card { background: var(--ai-surface-elevated); border: var(--ai-border);
      border-radius: var(--ai-radius); padding: 14px; }
    .price-alert-card.triggered { border-left: 3px solid #f44336; }
    .price-alert-card.active { border-left: 3px solid #4caf50; }
    .pa-header { margin-bottom: 8px; }
    .pa-model { display: block; font-weight: 600; color: var(--ai-text); text-decoration: none; font-size: 14px; }
    .pa-model:hover { color: var(--ai-accent); }
    .pa-provider { font-size: 12px; color: var(--ai-text-faint); text-transform: capitalize; margin-top: 2px; display: block; }
    .pa-body { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .pa-threshold, .pa-current { display: flex; flex-direction: column; gap: 2px; }
    .pa-label { font-size: 11px; color: var(--ai-text-faint); text-transform: uppercase; letter-spacing: 0.04em; }
    .pa-value { font-size: 16px; font-weight: 600; color: var(--ai-text); font-variant-numeric: tabular-nums; }
    .pa-current-value { font-size: 14px; color: var(--ai-text-muted); font-variant-numeric: tabular-nums; }
    .pa-footer { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--ai-text-faint);
      flex-wrap: wrap; }
    .pa-status { padding: 1px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
    .pa-status.active { background: #e8f5e9; color: #2e7d32; }
    .pa-status.inactive { background: #f5f5f5; color: #9e9e9e; }
    .pa-triggered { display: flex; align-items: center; gap: 4px; color: #f44336; font-size: 11px; }
    .pa-checked { color: var(--ai-text-faint); }
    .pa-actions { margin-left: auto; display: flex; gap: 4px; }
    .trend-list { display: flex; flex-direction: column; gap: 10px; }
    .trend-item { display: flex; align-items: center; gap: 12px; padding: 10px 0;
      border-bottom: var(--ai-border-subtle); }
    .trend-item:last-child { border-bottom: none; }
    .trend-model { font-weight: 600; color: var(--ai-text); text-decoration: none; font-size: 14px;
      min-width: 140px; }
    .trend-model:hover { color: var(--ai-accent); }
    .trend-provider { font-size: 12px; color: var(--ai-text-faint); text-transform: capitalize;
      min-width: 60px; }
    .trend-price-row { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .trend-price-label { font-size: 11px; color: var(--ai-text-faint); text-transform: uppercase; letter-spacing: 0.04em; }
    .trend-price-value { font-size: 16px; font-weight: 600; color: var(--ai-text);
      font-variant-numeric: tabular-nums; }
    .trend-change { font-size: 14px; font-weight: 600; min-width: 50px; text-align: right; font-variant-numeric: tabular-nums; }
    .trend-change.up { color: #4caf50; }
    .trend-change.down { color: #f44336; }
    .trend-mini-chart { width: 100px; height: 24px; flex-shrink: 0; }
    .mini-chart { width: 100%; height: 100%; }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; text-align: center;
      padding: 24px 0; }
    @media (max-width: 900px) { .two-col { grid-template-columns: 1fr; } }
  `]
})
export class PriceAlertsComponent implements OnInit {
  loading = signal(true);
  error = signal('');
  rules = signal<PriceAlertRule[]>([]);
  trends = signal<PriceAlertByModel[]>([]);

  ngOnInit() { this.load(); }

  load() {
    // No fabricated placeholder data — rules belong to the signed-in user via
    // /api/community/alerts; wiring is the follow-up. Honest empty state until then.
    this.loading.set(true);
    this.error.set('');
    this.rules.set([]);
    this.trends.set([]);
    this.loading.set(false);
  }

  toggleRule(rule: PriceAlertRule) {
    this.rules.update(rules => rules.map(r => r.id === rule.id ? { ...r, active: !r.active } : r));
  }

  getChartPoints(history: PriceHistoryPoint[]): string {
    if (history.length < 2) return '';
    const max = Math.max(...history.map(h => h.price));
    const min = Math.min(...history.map(h => h.price));
    const range = max - min || 1;
    const w = 100, h = 24, pad = 2;
    return history.map((p, i) => {
      const x = pad + (i / (history.length - 1)) * (w - 2 * pad);
      const y = h - pad - ((p.price - min) / range) * (h - 2 * pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }
}
