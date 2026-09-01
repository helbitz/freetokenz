import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiClient } from '../../core/api-client';
import { NewsSummaryDto } from '../../shared/models/news-dto';

@Component({
  selector: 'ai-news-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './news-detail.html',
  styleUrls: ['./news.scss']
})
export class NewsDetail implements OnInit {
  private readonly api = inject(ApiClient);
  slug = '';
  loading = signal(true);
  item: NewsSummaryDto | null = null;

  ngOnInit() {
    this.slug = document.location.pathname.split('/').pop() ?? '';
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.get<NewsSummaryDto>(`/api/news/${this.slug}`).subscribe({
      next: res => { this.item = res; this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}