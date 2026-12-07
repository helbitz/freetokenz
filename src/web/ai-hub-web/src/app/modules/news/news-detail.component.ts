import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiClient } from '../../core/api-client';
import { NewsDetailDto } from '../../shared/models/news-dto';

@Component({
  selector: 'ai-news-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './news-detail.html',
  styles: [`
    .news-detail { max-width: 800px; margin: 24px auto; padding: 0 16px; }
    .back { display: inline-block; margin-bottom: 16px; color: var(--ai-accent); text-decoration: none; }
    .back:hover { text-decoration: underline; }
    .category { text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.05em; }
    .summary { font-size: 1.15rem; color: var(--ai-text-secondary); line-height: 1.6; }
    .content { margin-top: 16px; line-height: 1.7; white-space: pre-wrap; color: var(--ai-text); }
    .provenance { margin-top: 12px; font-size: 0.85rem; color: var(--ai-text-muted); }
    .loading { display: flex; align-items: center; justify-content: center; padding: 48px 0; color: var(--ai-text-muted); gap: 12px; }
  `]
})
export class NewsDetail implements OnInit {
  private readonly api = inject(ApiClient);
  private readonly route = inject(ActivatedRoute);
  slug = '';
  loading = signal(true);
  item = signal<NewsDetailDto | null>(null);

  ngOnInit() {
    // The :slug route param — NOT document.location.pathname, which under SSR
    // reflects the shell URL, not the matched route (wrong article server-side).
    this.slug = this.route.snapshot.paramMap.get('slug') ?? '';
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.get<NewsDetailDto>(`/api/news/${this.slug}`).subscribe({
      next: res => { this.item.set(res ?? null); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  get confidenceLabel(): string {
    const map: Record<string, string> = { high: 'High', medium: 'Medium', low: 'Low', unknown: 'Unknown' };
    return map[this.item()?.confidence?.toLowerCase() ?? 'unknown'] ?? 'Unknown';
  }

  get confidenceColor(): string {
    const map: Record<string, string> = { high: 'primary', medium: 'warn', low: 'accent', unknown: 'primary' };
    return map[this.item()?.confidence?.toLowerCase() ?? 'unknown'] ?? 'primary';
  }
}