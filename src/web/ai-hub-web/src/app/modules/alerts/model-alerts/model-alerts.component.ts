import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from "@angular/material/sort";
import { MatTooltipModule } from "@angular/material/tooltip";

export interface ModelAlertRule {
  id: string;
  name: string;
  modelSlug: string;
  modelName: string;
  condition: 'price_above' | 'price_below' | 'price_changed' | 'api_changed' | 'removed';
  value?: number;
  providerSlug?: string;
  active: boolean;
  lastTriggered: string | null;
  createdAt: string;
}

export interface ModelChangeEvent {
  id: string;
  modelSlug: string;
  modelName: string;
  changeType: 'price_updated' | 'capability_added' | 'capability_removed' | 'provider_removed' | 'quantization_added' | 'new_version';
  description: string;
  detail: string;
  providerSlug?: string;
  detectedAt: string;
  verified: boolean;
}

@Component({
  selector: 'ai-model-alerts',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatTooltipModule,
    MatTableModule, MatSortModule],
  template: `
    <header class="sec-head">
      <h1>Model Alerts</h1>
      <p class="sub">Track specific models for price changes, capability updates, and availability changes (§14, §39).</p>
    </header>

    <div class="two-col">
      <section class="rules-section">
        <h2>Your Alert Rules</h2>
        <p class="section-intro">Models you're tracking for changes. We notify you when prices, capabilities, or availability change.</p>

        <div class="rules-actions">
          <button mat-flat-button color="primary" routerLink="/alerts/model-alerts/write">
            <mat-icon>add</mat-icon> New Alert Rule
          </button>
        </div>

        <table class="rules-table" *ngIf="rules().length">
          <thead>
            <tr>
              <th>Model</th>
              <th>Condition</th>
              <th>Threshold</th>
              <th>Status</th>
              <th>Last Trigger</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (rule of rules(); track rule.id) {
              <tr class="rule-row" [class.inactive]="!rule.active">
                <td>
                  <a [routerLink]="['/discover/models', rule.modelSlug]" class="model-name">{{ rule.modelName }}</a>
                  <span class="provider" *ngIf="rule.providerSlug">via {{ rule.providerSlug }}</span>
                </td>
                <td class="condition-cell">
                  <span class="condition-badge" [class]="rule.condition">{{ rule.condition.replace('_', ' ') }}</span>
                </td>
                <td class="value-cell">
                  @if (rule.value !== undefined) {
                    {{ rule.value | currency:'USD':'symbol':'1.0-4' }}/1M tokens
                  } @else {
                    <span class="muted">Any change</span>
                  }
                </td>
                <td>
                  <span class="status-badge" [class.active]="rule.active" [class.inactive]="!rule.active">
                    {{ rule.active ? 'Active' : 'Paused' }}
                  </span>
                </td>
                <td class="last-cell">
                  @if (rule.lastTriggered) {
                    {{ rule.lastTriggered }} ago
                  } @else {
                    <span class="muted">Never</span>
                  }
                </td>
                <td>
                  <button mat-icon-button [matTooltip]="rule.active ? 'Pause alert' : 'Resume alert'" (click)="toggleRule(rule)">
                    <mat-icon>{{ rule.active ? 'pause_circle' : 'play_circle' }}</mat-icon>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
        <p *ngIf="!rules().length" class="empty">No alert rules yet. Create one to track a model.</p>
      </section>

      <section class="changes-section">
        <h2>Recent Model Changes</h2>
        <p class="section-intro">Recently detected changes across the model ecosystem — prices, capabilities, versions.</p>

        <div class="changes-list" *ngIf="changes().length">
          @for (change of changes(); track change.id) {
            <div class="change-card" [class.verified]="change.verified">
              <div class="change-icon">
                <mat-icon>{{ change.changeType.includes('price') ? 'payments' : change.changeType.includes('version') ? 'code' : 'edit' }}</mat-icon>
              </div>
              <div class="change-content">
                <a [routerLink]="['/discover/models', change.modelSlug]" class="change-model">{{ change.modelName }}</a>
                <span class="change-type-badge" [class]="change.changeType.replace('_', '-')">{{ change.changeType.replace(/_/g, ' ') }}</span>
                <p class="change-desc">{{ change.description }}</p>
                <div class="change-meta">
                  <span class="change-time">{{ change.detectedAt }}</span>
                  @if (change.verified) {
                    <span class="verified-badge"><mat-icon>check_circle</mat-icon> Verified</span>
                  }
                  <a *ngIf="change.providerSlug" [routerLink]="['/discover/providers', change.providerSlug]" class="provider-link">
                    {{ change.providerSlug }}
                  </a>
                </div>
              </div>
            </div>
          }
        </div>
        <p *ngIf="!changes().length" class="empty">No recent model changes detected.</p>
      </section>
    </div>
  `,
  styles: [
    `.sec-head{margin-bottom:24px}.sec-head h1{font-size:32px;letter-spacing:-.02em;margin:0 0 6px}.sub{color:var(--ai-text-muted);margin:0}.two-col{display:grid;grid-template-columns:1fr 1fr;gap:20px}.rules-section,.changes-section{background:var(--ai-surface);border:var(--ai-border);border-radius:var(--ai-radius);padding:20px}.rules-section h2,.changes-section h2{font-size:20px;margin:0 0 4px}.section-intro{color:var(--ai-text-muted);margin:0 0 16px;font-size:14px}.rules-actions{margin-bottom:16px}.rules-table{width:100%;border-collapse:collapse;font-size:13px}.rules-table th{text-align:left;padding:8px 10px;color:var(--ai-text-muted);font-weight:500;border-bottom:var(--ai-border);font-size:12px;text-transform:uppercase;letter-spacing:.04em}.rule-row{border-bottom:var(--ai-border-subtle);transition:background .15s}.rule-row:hover{background:var(--ai-surface-elevated)}.rule-row.inactive{opacity:.5}.model-name{display:block;color:var(--ai-text);text-decoration:none;font-weight:500;font-size:13px}.model-name:hover{color:var(--ai-accent)}.provider{display:block;color:var(--ai-text-faint);font-size:11px;text-transform:capitalize;margin-top:2px}.condition-badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11px;text-transform:capitalize;background:var(--ai-surface-elevated);color:var(--ai-text-muted)}.condition-badge.price-above{background:#ffebee;color:#c62828}.condition-badge.price-below{background:#e8f5e9;color:#2e7d32}.condition-badge.price-changed{background:#fff3e0;color:#e65100}.condition-badge.api-changed{background:#e3f2fd;color:#1565c0}.condition-badge.removed{background:#fce4ec;color:#b71c1c}.value-cell{color:var(--ai-text);font-variant-numeric:tabular-nums}.status-badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11px;text-transform:uppercase;letter-spacing:.03em;font-weight:600}.status-badge.active{background:#e8f5e9;color:#2e7d32}.status-badge.inactive{background:#f5f5f5;color:#9e9e9e}.last-cell{color:var(--ai-text-faint);font-size:12px}.muted{color:var(--ai-text-faint)}.changes-list{display:flex;flex-direction:column;gap:10px}.change-card{display:flex;gap:12px;background:var(--ai-surface-elevated);border:var(--ai-border-subtle);border-radius:var(--ai-radius);padding:12px;position:relative}.change-icon{width:36px;height:36px;border-radius:50%;background:var(--ai-surface);display:flex;align-items:center;justify-content:center;flex-shrink:0}.change-icon mat-icon{font-size:20px;color:var(--ai-text-muted)}.change-content{flex:1}.change-model{display:block;font-weight:600;color:var(--ai-text);text-decoration:none;font-size:14px;margin-bottom:2px}.change-model:hover{color:var(--ai-accent)}.change-type-badge{display:inline-block;padding:1px 6px;border-radius:4px;font-size:10px;text-transform:uppercase;letter-spacing:.04em;font-weight:600;background:var(--ai-surface);color:var(--ai-text-muted);margin-right:8px;vertical-align:middle}.change-type-badge.price-updated{background:#fff3e0;color:#e65100}.change-type-badge.capability-added{background:#e8f5e9;color:#2e7d32}.change-type-badge.capability-removed{background:#ffebee;color:#c62828}.change-type-badge.provider-removed{background:#fce4ec;color:#b71c1c}.change-type-badge.quantization-added{background:#e3f2fd;color:#1565c0}.change-type-badge.new-version{background:#f3e5f5;color:#7b1fa2}.change-desc{color:var(--ai-text-muted);margin:0 0 6px;font-size:13px;line-height:1.4}.change-meta{display:flex;gap:10px;align-items:center;font-size:11px;color:var(--ai-text-faint);flex-wrap:wrap}.change-time{color:var(--ai-text-faint)}.verified-badge{display:flex;align-items:center;gap:3px;color:#4caf50;font-size:11px}`,
  ],
})
export class ModelAlertsComponent implements OnInit {
  loading = signal(true);
  error = signal('');
  rules = signal<ModelAlertRule[]>([]);
  changes = signal<ModelChangeEvent[]>([]);

  ngOnInit() { this.load(); }

  load() {
    // No fabricated placeholder data — the session-keyed endpoints
    // (GET/POST /api/community/alerts, /api/changes) exist; wiring this page's
    // rule DTOs to them is the follow-up. Until then: honest empty state.
    this.loading.set(true);
    this.error.set('');
    this.rules.set([]);
    this.changes.set([]);
    this.loading.set(false);
  }

  toggleRule(rule: ModelAlertRule) {
    this.rules.update(rules => rules.map(r => r.id === rule.id ? { ...r, active: !r.active } : r));
  }
}
