import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiClient } from '../../../core/api-client';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface HardwareItem {
  id: string;
  slug: string;
  name: string;
  manufacturer: string;
  kind: string;
  vramGb: number | null;
  architecture: string | null;
  approxPriceUsd: number | null;
  confidence: string | null;
  lastVerifiedUtc: string | null;
}

@Component({
  selector: 'ai-hardware',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <h2>Hardware</h2>
    <p class="subtitle">GPUs, Apple Silicon, CPUs, and NPUs for local AI inference (§23).</p>

    <div class="section-row">
      <div class="col">
        <h3>Best GPUs Under $500</h3>
        <p class="hint">Value-ranked by price — the best bang for your buck (§23).</p>
        <ul class="grid">
          <li *ngFor="let h of bestUnder500()" class="card">
            <a [routerLink]="['/local-ai/hardware', h.slug]">
              <span class="name">{{ h.name }}</span>
              <span class="price">{{ h.approxPriceUsd !== null ? h.approxPriceUsd : 'N/A' }}</span>
            </a>
            <span class="badges">
              <span class="vram">{{ h.vramGb }}GB VRAM</span>
              <ai-status-badge [kind]="h.confidence === 'Verified' ? 'free' : 'limited'" [label]="h.confidence ?? ''"></ai-status-badge>
              <ai-freshness-badge [lastVerified]="h.lastVerifiedUtc"></ai-freshness-badge>
            </span>
          </li>
        </ul>
      </div>
      <div class="col">
        <h3>Hardware Directory</h3>
        <p class="hint">All supported devices, organized by kind.</p>
        <ul class="list">
          <li *ngFor="let h of allHardware()" class="list-item">
            <a [routerLink]="['/local-ai/hardware', h.slug]">{{ h.name }}</a>
            <span class="meta">{{ h.kind }} · {{ h.vramGb }}GB</span>
          </li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .section-row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .grid { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
    .list { list-style: none; padding: 0; margin: 0; }
    .card { padding: 12px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .card a { text-decoration: none; color: inherit; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .name { font-weight: 600; font-size: 15px; }
    .price { font-weight: 700; color: var(--ai-accent); }
    .meta { font-size: 12px; color: var(--ai-text-muted); }
    .list-item { padding: 8px 12px; border-bottom: var(--ai-border); display: flex; justify-content: space-between; align-items: center; }
    .list-item a { text-decoration: none; color: var(--ai-text); font-weight: 500; }
    .list-item a:hover { color: var(--ai-accent); }
    .badges { display: flex; gap: 6px; align-items: center; }
    .vram { font-size: 12px; color: var(--ai-text-muted); background: var(--ai-surface); padding: 2px 8px; border-radius: var(--ai-radius-sm); }
    .hint { font-size: 13px; color: var(--ai-text-muted); }
    @media (max-width: 800px) { .section-row { grid-template-columns: 1fr; } }
  `]
})
export class HardwareComponent implements OnInit {
  private api = inject(ApiClient);
  private http = inject(HttpClient);
  bestUnder500 = signal<HardwareItem[]>([]);
  allHardware = signal<HardwareItem[]>([]);

  ngOnInit() {
    this.http.get<ApiResponse<HardwareItem[]>>('/api/hardware/best-under-500').subscribe({
      next: res => { if (res.data) this.bestUnder500.set(res.data); }
    });
    this.http.get<ApiResponse<HardwareItem[]>>('/api/hardware').subscribe({
      next: res => { if (res.data) this.allHardware.set(res.data); }
    });
  }
}