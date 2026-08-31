import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface ChangeEvent {
  id: string;
  changeType: string;
  modelName: string | null;
  providerName: string | null;
  occurredAtUtc: string;
  oldValue: string | null;
  newValue: string | null;
  confidence: string | null;
  manuallyVerified: boolean;
  sourceUrl: string | null;
}

@Component({
  selector: 'ai-changes',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <h2>Change Tracking</h2>
    <p class="subtitle">Public free-tier change feed (§13).</p>
    <div class="toolbar">
      <input type="search" placeholder="Filter changes..." [value]="query()"
        (input)="onQuery($event)" />
      <button (click)="load()">Search</button>
    </div>
    <p *ngIf="loading()" class="muted">Loading…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>
    <ul class="feed" *ngIf="items().length > 0">
      <li *ngFor="let c of items()" class="event">
        <span class="type">{{ c.changeType }}</span>
        <span *ngIf="c.modelName" class="name">{{ c.modelName }}</span>
        <span *ngIf="c.providerName" class="provider">by {{ c.providerName }}</span>
        <span class="date">{{ c.occurredAtUtc | date:'mediumDate' }}</span>
      </li>
    </ul>
    <p *ngIf="items().length === 0 && !loading()">No changes found.</p>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .toolbar { display: flex; gap: 8px; margin-bottom: 16px; }
    .search { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
    .feed { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    .event { display: flex; gap: 12px; align-items: center; padding: 10px 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .type { font-weight: 600; text-transform: capitalize; }
    .name { font-weight: 500; }
    .provider { color: var(--ai-text-muted); }
    .date { color: var(--ai-text-muted); margin-left: auto; }
    .muted { color: var(--ai-text-muted); }
    .error { color: var(--ai-error); }
  `]
})
export class ChangesComponent {
  private http = inject(HttpClient);
  query = signal('');
  items = signal<ChangeEvent[]>([]);
  loading = signal(false);
  error = signal('');

  load() {
    this.loading.set(true);
    const q = this.query();
    const params = q ? `?query=${encodeURIComponent(q)}` : '';
    this.http.get<{ items: ChangeEvent[] }>(`/api/changes${params}`).subscribe({
      next: res => { this.items.set(res.items ?? []); this.loading.set(false); },
      error: err => { this.error.set(err.message ?? 'Failed to load'); this.loading.set(false); }
    });
  }

  onQuery(e: Event) { this.query.set((e.target as HTMLInputElement).value); }

  constructor() { this.load(); }
}