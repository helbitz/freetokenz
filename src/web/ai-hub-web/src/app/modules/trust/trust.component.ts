import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { PageTitleService } from '../../core/page-title.service';

interface TrustSection {
  title: string;
  content: string;
  items?: string[];
}

/// Shape returned by GET /api/trust/methodology (TrustController returns a raw
/// { methodology: { freeOffers, pricing, rankings, communityBenchmarks }, summary }
/// object — NOT an array and not the ApiResponse envelope).
interface TrustMethodologyResponse {
  methodology?: {
    freeOffers?: { howVerified?: string; confidenceLevels?: string[]; freshnessCategories?: string[] };
    pricing?: { source?: string; updateFrequency?: string };
    rankings?: { scoring?: string; policy?: string };
    communityBenchmarks?: { trustScore?: string; labeling?: string };
  };
}

@Component({
  selector: 'ai-trust',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="trust-page">
      <header class="page-header">
        <h1>Trust & Methodology</h1>
        <p class="subtitle">How AI Hub verifies data, ranks results, and handles community content.</p>
      </header>

      @if (loading()) {
        <p>Loading methodology...</p>
      } @else {
        <section class="section" *ngFor="let sec of sections()">
          <h2>{{ sec.title }}</h2>
          <p>{{ sec.content }}</p>
          @if (sec.items && sec.items.length) {
            <ul>
              @for (item of sec.items; track item) {
                <li [innerHTML]="item"></li>
              }
            </ul>
          }
        </section>
      }

      <p class="back"><a routerLink="/">← Back to AI Hub</a></p>
    </div>
  `,
  styles: [
    `.trust-page { max-width: 860px; margin: 0 auto; padding: 24px; }`,
    `.page-header { margin-bottom: 18px; }`,
    `.subtitle { color: var(--ai-text-muted, #9aa3b2); }`,
    `.section { margin: 18px 0; padding: 16px; background: var(--ai-surface, #1c2029); border: 1px solid var(--ai-border-color, #2b313d); border-radius: var(--ai-radius-md, 10px); }`,
    `.back { margin-top: 24px; }`,
    `a { color: var(--ai-accent, #4f8cff); }`,
  ]
})
export class TrustComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly pageTitle = inject(PageTitleService);

  sections = signal<TrustSection[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.pageTitle.setTitle('Trust & Methodology');
    this.http.get<TrustMethodologyResponse>('/api/trust/methodology').subscribe({
      next: (res) => {
        const m = res?.methodology;
        if (!m) throw new Error('unexpected methodology payload');
        this.sections.set([
          {
            title: 'Free Offers',
            content: m.freeOffers?.howVerified ?? '',
            items: [
              ...(m.freeOffers?.confidenceLevels ?? []).map((c) => `Confidence: ${c}`),
              ...(m.freeOffers?.freshnessCategories ?? []).map((f) => `Freshness: ${f}`),
            ],
          },
          {
            title: 'Pricing',
            content: [m.pricing?.source, m.pricing?.updateFrequency].filter(Boolean).join(' '),
          },
          {
            title: 'Rankings',
            content: m.rankings?.scoring ?? '',
            items: m.rankings?.policy ? [m.rankings.policy] : [],
          },
          {
            title: 'Community Benchmarks',
            content: [m.communityBenchmarks?.trustScore, m.communityBenchmarks?.labeling]
              .filter(Boolean)
              .join(' '),
          },
        ]);
        this.loading.set(false);
      },
      error: () => {
        this.sections.set([
          { title: 'Free Offers', content: 'We cross-check every free offer against official provider pages and community submissions. Each offer carries a freshness badge and source confidence.', items: ['Verified: confirmed from official provider sources.', 'Provider-reported: claimed by the provider and not yet independently confirmed.', 'Community-reported: submitted by users with a trust score.', 'Estimated: inferred from historical patterns or public signals.'] },
          { title: 'Rankings', content: 'Rankings use transparent weighted scoring: Free Value Score, Quality, Context, Tool Support, Reliability, Speed, and Accessibility. Payment never alters factual pricing, benchmarks, or ranking position.' },
          { title: 'Community Benchmarks', content: 'Community benchmarks are labeled clearly as community-generated. Submissions include a 0–100 trust score based on hardware, runtime, and history.' },
          { title: 'Outdated Data', content: 'We track last-verified dates and show freshness categories directly on cards and tables. Stale data is never presented as current.' },
          { title: 'Sponsored Content & Affiliates', content: 'Sponsored listings are visually distinct and labeled. Affiliate links are disclosed. Editorial rankings remain independent from payment.' },
        ]);
        this.loading.set(false);
      }
    });
  }
}
