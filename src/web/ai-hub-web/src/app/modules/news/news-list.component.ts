import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiClient } from '../../core/api-client';
import { NewsSummaryDto } from '../../shared/models/news-dto';

@Component({
  selector: 'ai-news-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatCardModule, MatProgressSpinnerModule],
  templateUrl: './news-list.html',
  styleUrls: ['./news.scss']
})
export class NewsList implements OnInit {
  private readonly api = inject(ApiClient);

  query = '';
  loading = signal(true);
  items: NewsSummaryDto[] = [];
  categories = ['ModelReleases', 'ProviderChanges', 'LocalAi', 'Tools', 'Industry'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const params = this.query ? `?page=1&pageSize=20&category=${this.query}` : '?page=1&pageSize=20';
    // NewsController.List returns ApiResponse<List<NewsSummaryDto>> — a bare
    // list in `data`, NOT { items }. Use getList which unwraps that shape.
    this.api.getList<NewsSummaryDto>(`/api/news${params}`).subscribe({
      next: res => { this.items = res; this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  trackById(index: number, item: NewsSummaryDto): string {
    return item.id;
  }
}