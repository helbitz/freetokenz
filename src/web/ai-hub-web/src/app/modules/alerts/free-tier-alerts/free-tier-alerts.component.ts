import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { SignalRService } from '../../../core/signalr.service';
import { AlertService } from '../../../core/alert.service';

export interface ActiveAlert {
  id: string;
  type: 'free-tier' | 'model' | 'price';
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  modelSlug?: string;
  providerSlug?: string;
  threshold?: number;
  current?: number;
  triggeredAt: string;
  acknowledged: boolean;
}

export interface AlertFilter {
  type: 'all' | 'free-tier' | 'model' | 'price';
  severity: 'all' | 'info' | 'warning' | 'critical';
  acknowledged: 'all' | 'unread' | 'read';
}

@Component({
  selector: 'ai-free-tier-alerts',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatTooltipModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, MatProgressBarModule],
  template: `
    <header class="sec-head">
      <h1>Free Tier Alerts</h1>
      <p class="sub">Get notified when free tiers change, hit limits, or new free offerings appear (§14, §55).</p>
      <div class="alerts-summary" *ngIf="alerts().length">
        <div class="summary-pill critical" *ngIf="criticalCount()">
          <mat-icon>error</mat-icon> {{ criticalCount() }} Critical
        </div>
        <div class="summary-pill warning" *ngIf="warningCount()">
          <mat-icon>warning</mat-icon> {{ warningCount() }} Warning
        </div>
        <div class="summary-pill info" *ngIf="infoCount()">
          <mat-icon>info</mat-icon> {{ infoCount() }} Info
        </div>
      </div>
    </header>

    <div class="controls">
      <mat-form-field appearance="outline" style="width:180px">
        <mat-label>Alert type</mat-label>
        <mat-select [value]="filter().type" (selectionChange)="filter.set({ ...filter(), type: $event.value })">
          <mat-option value="all">All types</mat-option>
          <mat-option value="free-tier">Free tier</mat-option>
          <mat-option value="model">Model</mat-option>
          <mat-option value="price">Price</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-form-field appearance="outline" style="width:160px">
        <mat-label>Severity</mat-label>
        <mat-select [value]="filter().severity" (selectionChange)="filter.set({ ...filter(), severity: $event.value })">
          <mat-option value="all">All</mat-option>
          <mat-option value="critical">Critical</mat-option>
          <mat-option value="warning">Warning</mat-option>
          <mat-option value="info">Info</mat-option>
        </mat-select>
      </mat-form-field>
      <mat-slide-toggle [(ngModel)]="filter().acknowledged" color="primary">
        Show unread only
      </mat-slide-toggle>
    </div>

    <p *ngIf="loading()" class="muted">Loading alerts…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="alert-list" *ngIf="filteredAlerts().length">
      @for (alert of filteredAlerts(); track alert.id) {
        <div class="alert-card" [class]="alert.severity" [class.acknowledged]="alert.acknowledged">
          <div class="alert-header">
            <div class="alert-icon">
              <mat-icon>{{ alert.severity === 'critical' ? 'error' : alert.severity === 'warning' ? 'warning' : 'info' }}</mat-icon>
            </div>
            <div class="alert-title-group">
              <h3>{{ alert.title }}</h3>
              <span class="alert-time">{{ alert.triggeredAt }}</span>
            </div>
            <button mat-icon-button [matTooltip]="alert.acknowledged ? 'Mark unread' : 'Acknowledge'" (click)="toggleAck(alert)">
              <mat-icon>{{ alert.acknowledged ? 'unread_notification' : 'check_circle' }}</mat-icon>
            </button>
          </div>
          <p class="alert-desc">{{ alert.description }}</p>
          <div class="alert-meta" *ngIf="alert.providerSlug">
            <span class="provider">{{ alert.providerSlug }}</span>
            <a *ngIf="alert.modelSlug" [routerLink]="['/discover/models', alert.modelSlug]" class="model-link">
              {{ alert.modelSlug }}
            </a>
          </div>
          <div class="alert-progress" *ngIf="alert.current !== undefined && alert.threshold !== undefined">
            <div class="progress-label">
              <span>Current</span>
              <span>{{ alert.current }} / {{ alert.threshold }}</span>
            </div>
            <mat-progress-bar mode="determinate" [value]="(alert.current / alert.threshold) * 100"></mat-progress-bar>
          </div>
        </div>
      }
    </div>
    <p *ngIf="!filteredAlerts().length && !loading()" class="empty-main">No free tier alerts. Your monitored tiers are all stable.</p>

    <section class="setup-section">
      <h2>Set Up Monitoring</h2>
      <p class="setup-intro">Monitor specific free tiers and get alerted when they change or approach limits.</p>
      <div class="setup-grid">
        <div class="setup-card">
          <h3>Watch a Free Tier</h3>
          <p>Get alerted when a provider changes their free tier pricing, limits, or availability.</p>
          <button mat-stroked-button color="primary" routerLink="/alerts/watchlist">
            <mat-icon>add</mat-icon> Add Watch
          </button>
        </div>
        <div class="setup-card">
          <h3>Price Drop Alerts</h3>
          <p>Get notified when API prices drop below your target threshold for a model you use.</p>
          <button mat-stroked-button color="primary" (click)="openPriceAlert()">
            <mat-icon>add</mat-icon> Set Alert
          </button>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .alerts-summary { display: flex; gap: 8px; }
    .summary-pill { display: flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px;
      font-size: 13px; font-weight: 500; }
    .summary-pill.critical { background: #fce4ec; color: #b71c1c; }
    .summary-pill.warning { background: #fff3e0; color: #e65100; }
    .summary-pill.info { background: #e3f2fd; color: #0d47a1; }
    .controls { display: flex; gap: 12px; align-items: center; margin-bottom: 20px; flex-wrap: wrap; }
    .alert-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 32px; }
    .alert-card { background: var(--ai-surface); border: var(--ai-border); border-left-width: 4px;
      border-radius: var(--ai-radius); padding: 14px; }
    .alert-card.critical { border-left-color: #b71c1c; }
    .alert-card.warning { border-left-color: #e65100; }
    .alert-card.info { border-left-color: #0d47a1; }
    .alert-card.acknowledged { opacity: 0.6; }
    .alert-header { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 6px; }
    .alert-icon { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center;
      justify-content: center; flex-shrink: 0; }
    .alert-card.critical .alert-icon { background: #fce4ec; }
    .alert-card.warning .alert-icon { background: #fff3e0; }
    .alert-card.info .alert-icon { background: #e3f2fd; }
    .alert-icon mat-icon { font-size: 20px; }
    .alert-card.critical .alert-icon mat-icon { color: #b71c1c; }
    .alert-card.warning .alert-icon mat-icon { color: #e65100; }
    .alert-card.info .alert-icon mat-icon { color: #0d47a1; }
    .alert-title-group { flex: 1; }
    .alert-title-group h3 { font-size: 14px; margin: 0 0 2px; color: var(--ai-text); }
    .alert-time { font-size: 12px; color: var(--ai-text-faint); }
    .alert-desc { color: var(--ai-text-muted); margin: 0 0 8px; font-size: 13px; line-height: 1.5; }
    .alert-meta { display: flex; gap: 12px; font-size: 12px; color: var(--ai-text-muted);
      padding-bottom: 8px; border-bottom: var(--ai-border); margin-bottom: 8px; }
    .provider { text-transform: capitalize; }
    .model-link { color: var(--ai-accent); text-decoration: none; }
    .model-link:hover { text-decoration: underline; }
    .alert-progress { margin-top: 4px; }
    .progress-label { display: flex; justify-content: space-between; font-size: 11px; color: var(--ai-text-faint);
      margin-bottom: 4px; }
    .setup-section { padding: 20px; background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); }
    .setup-section h2 { font-size: 20px; margin: 0 0 6px; }
    .setup-intro { color: var(--ai-text-muted); margin: 0 0 16px; }
    .setup-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .setup-card { background: var(--ai-surface-elevated); padding: 14px; border-radius: var(--ai-radius);
      border: var(--ai-border-subtle); }
    .setup-card h3 { font-size: 14px; margin: 0 0 4px; color: var(--ai-text); }
    .setup-card p { color: var(--ai-text-muted); margin: 0 0 10px; font-size: 13px; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class FreeTierAlertsComponent implements OnInit, OnDestroy {
  private readonly signalR = inject(SignalRService);
  private readonly alertService = inject(AlertService);
  private destroy$ = new Subject<void>();

  loading = signal(true);
  error = signal('');
  alerts = signal<ActiveAlert[]>([]);
  filter = signal<AlertFilter>({ type: 'all', severity: 'all', acknowledged: 'all' });
  unreadCount = signal(0);

  get criticalCount() { return () => this.alerts().filter(a => a.severity === 'critical' && (!this.filter().acknowledged || this.filter().acknowledged === 'all' || !a.acknowledged)).length; }
  get warningCount() { return () => this.alerts().filter(a => a.severity === 'warning' && (!this.filter().acknowledged || this.filter().acknowledged === 'all' || !a.acknowledged)).length; }
  get infoCount() { return () => this.alerts().filter(a => a.severity === 'info' && (!this.filter().acknowledged || this.filter().acknowledged === 'all' || !a.acknowledged)).length; }

  get filteredAlerts() {
    return () => {
      let result = this.alerts();
      if (this.filter().type !== 'all') result = result.filter(a => a.type === this.filter().type);
      if (this.filter().severity !== 'all') result = result.filter(a => a.severity === this.filter().severity);
      if (this.filter().acknowledged === 'unread') result = result.filter(a => !a.acknowledged);
      return result.sort((a, b) => new Date(b.triggeredAt).getTime() - new Date(a.triggeredAt).getTime());
    };
  }

  ngOnInit() {
    this.load();
    // SignalR alerts$ is a signal now — update via signalR.alerts.set() from elsewhere
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.alertService.getAlerts().pipe(takeUntil(this.destroy$)).subscribe({
      next: alerts => { this.alerts.set(alerts.map(a => ({ ...a, description: a.message, acknowledged: a.read }))); this.loading.set(false); },
      error: () => { this.loading.set(false); this.error.set('Failed to load alerts'); }
    });
  }

  toggleAck(alert: ActiveAlert) {
    this.alertService.acknowledgeAlert(alert.id).subscribe(() => {
      this.alerts.update(alerts => alerts.map(a => a.id === alert.id ? { ...a, acknowledged: !a.acknowledged } : a));
    });
  }

  openPriceAlert() { /* TODO: open price alert dialog */ }
}
