import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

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

      <section class="section">
        <h2>Free Offers</h2>
        <p>We cross-check every free offer against official provider pages and community submissions. Each offer carries a freshness badge and source confidence.</p>
        <ul>
          <li><strong>Verified</strong>: confirmed from official provider sources.</li>
          <li><strong>Provider-reported</strong>: claimed by the provider and not yet independently confirmed.</li>
          <li><strong>Community-reported</strong>: submitted by users with a trust score.</li>
          <li><strong>Estimated</strong>: inferred from historical patterns or public signals.</li>
        </ul>
      </section>

      <section class="section">
        <h2>Rankings</h2>
        <p>Rankings use transparent weighted scoring: Free Value Score, Quality, Context, Tool Support, Reliability, Speed, and Accessibility.</p>
        <p>Payment never alters factual pricing, benchmarks, or ranking position.</p>
      </section>

      <section class="section">
        <h2>Community Benchmarks</h2>
        <p>Community benchmarks are labeled clearly as community-generated. Submissions include a 0–100 trust score based on hardware, runtime, and history.</p>
      </section>

      <section class="section">
        <h2>Outdated Data</h2>
        <p>We track last-verified dates and show freshness categories directly on cards and tables. Stale data is never presented as current.</p>
      </section>

      <section class="section">
        <h2>Sponsored Content & Affiliates</h2>
        <p>Sponsored listings are visually distinct and labeled. Affiliate links are disclosed. Editorial rankings remain independent from payment.</p>
      </section>

      <p class="back"><a routerLink="/">← Back to AI Hub</a></p>
    </div>
  `,
  styles: [`
    .trust-page { max-width: 860px; margin: 0 auto; padding: 24px; }
    .page-header { margin-bottom: 18px; }
    .subtitle { color: var(--ai-text-muted, #9aa3b2); }
    .section { margin: 18px 0; padding: 16px; background: var(--ai-surface, #1c2029); border: 1px solid var(--ai-border-color, #2b313d); border-radius: var(--ai-radius-md, 10px); }
    .back { margin-top: 24px; }
    a { color: var(--ai-accent, #4f8cff); }
  `]
})
export class TrustComponent {}
