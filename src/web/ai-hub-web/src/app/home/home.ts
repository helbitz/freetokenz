import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

interface Snapshot {
  freeModelsCount: number;
  providersCount: number;
  freeOffersCount: number;
  updatedTodayCount: number;
  pricingChangesThisWeekCount: number;
  latestNewsCount: number;
}

interface FreeOfferSummary {
  id: string;
  providerName: string;
  modelName: string;
  accessType: string;
  requestsPerDay: number | null;
  contextWindow: number | null;
  toolCalling: boolean;
  vision: boolean;
  api: boolean;
  provenance: { lastVerifiedUtc: string | null } | null;
}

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

interface ModelSummary {
  id: string;
  slug: string;
  name: string;
  developer: string | null;
  parameterCountB: number | null;
  contextWindow: number | null;
  modalities: string | null;
  provenance: { lastVerifiedUtc: string | null } | null;
}

interface HomeData {
  snapshot: Snapshot;
  featuredFreeOffers: FreeOfferSummary[];
  recentChanges: ChangeEvent[];
  popularModels: ModelSummary[];
  localSpotlight: ModelSummary | null;
  latestNews: NewsSummaryDto[];
}

interface NewsSummaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  publishedDate: string | null;
}

@Component({
  selector: 'ai-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly examples = [
    'Best free coding model',
    'Can I run a 70B model?',
    'Free API with 1M tokens',
    'Best model for agents'
  ];

  query = '';
  loading = signal(true);
  data = signal<HomeData | null>(null);

  ngOnInit() {
    this.http.get<{ data: HomeData }>('/api/home').subscribe({
      next: res => { this.data.set(res.data); this.loading.set(false); },
      error: () => { this.loading.set(false); }
    });
  }

  search() {
    const q = this.query.trim();
    if (q) this.router.navigate(['/search'], { queryParams: { q } });
  }

  go(route: string) {
    this.router.navigate([route]);
  }

  formatNumber(n: number): string {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n.toString();
  }
}
