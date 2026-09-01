import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiClient } from '../../../core/api-client';
import { ApiResponse } from '../../../shared/models/api-response';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

interface RuntimeItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  supportsWindows: boolean;
  supportsLinux: boolean;
  supportsMacos: boolean;
  supportsNvidia: boolean;
  supportsAmd: boolean;
  supportsIntel: boolean;
  supportsAppleSilicon: boolean;
  multiGpu: boolean;
  installationDifficulty: number;
}

@Component({
  selector: 'ai-runtimes',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadge, FreshnessBadge],
  template: `
    <h2>Runtimes</h2>
    <p class="subtitle">Local inference runtimes — llama.cpp, Ollama, LM Studio, vLLM, MLX, and more (§19).</p>
    <ul class="grid">
      <li *ngFor="let r of runtimes()" class="card">
        <a [routerLink]="['/local-ai/runtimes', r.slug]">
          <span class="name">{{ r.name }}</span>
          <span class="diff">Difficulty: {{ r.installationDifficulty }}/5</span>
        </a>
        <p class="desc">{{ r.description }}</p>
        <div class="platforms">
          <span [class.platform-yes]="r.supportsWindows" [class.platform-no]="!r.supportsWindows">Win</span>
          <span [class.platform-yes]="r.supportsLinux" [class.platform-no]="!r.supportsLinux">Linux</span>
          <span [class.platform-yes]="r.supportsAppleSilicon" [class.platform-no]="!r.supportsAppleSilicon">Mac</span>
          <span [class.platform-yes]="r.multiGpu" [class.platform-no]="!r.multiGpu">Multi-GPU</span>
        </div>
      </li>
    </ul>
    <p *ngIf="runtimes().length === 0" class="muted">No runtimes found.</p>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .grid { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
    .card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .card a { text-decoration: none; color: inherit; display: flex; justify-content: space-between; align-items: center; }
    .name { font-weight: 600; font-size: 16px; }
    .diff { font-size: 12px; color: var(--ai-text-muted); }
    .desc { font-size: 13px; color: var(--ai-text-muted); margin: 6px 0; line-height: 1.4; }
    .platforms { display: flex; gap: 6px; }
    .platform-yes { font-size: 11px; padding: 2px 8px; border-radius: var(--ai-radius-sm); background: #d4edda; color: #155724; }
    .platform-no { font-size: 11px; padding: 2px 8px; border-radius: var(--ai-radius-sm); background: #f8d7da; color: #721c24; }
    .muted { color: var(--ai-text-muted); text-align: center; padding: 20px; }
  `]
})
export class RuntimesComponent implements OnInit {
  private http = inject(HttpClient);
  runtimes = signal<RuntimeItem[]>([]);

  ngOnInit() {
    this.http.get<ApiResponse<RuntimeItem[]>>('/api/runtimes').subscribe({
      next: res => { if (res.data) this.runtimes.set(res.data); }
    });
  }
}