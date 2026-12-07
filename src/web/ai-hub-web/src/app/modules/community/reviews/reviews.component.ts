import { Component, inject, signal, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';

export interface ReviewItem {
  id: string;
  modelSlug: string;
  modelName: string;
  rating: number;
  title: string;
  excerpt: string;
  pros: string[];
  cons: string[];
  author: string;
  date: string;
  helpful: number;
  tags: string[];
}

export interface ReviewCategory {
  name: string;
  reviews: ReviewItem[];
}

@Component({
  selector: 'ai-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatChipsModule, MatExpansionModule],
  template: `
    <header class="sec-head">
      <h1>Reviews</h1>
      <p class="sub">Honest user reviews — what works, what doesn't, real-world experiences (§30).</p>
    </header>

    <p *ngIf="loading()" class="muted">Loading reviews…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="categories" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="review-list">
            @for (r of c.reviews; track r.id) {
              <li class="review-card">
                <div class="review-header">
                  <a [routerLink]="['/discover/models', r.modelSlug]" class="review-model">{{ r.modelName }}</a>
                  <div class="stars">
                    @for (s of [1,2,3,4,5]; track s) {
                      <mat-icon [class.filled]="s <= r.rating">star</mat-icon>
                    }
                  </div>
                  <span class="rating-num">{{ r.rating }}/5</span>
                </div>
                <a [routerLink]="['/community/reviews', r.id]" class="review-title">{{ r.title }}</a>
                <p class="review-excerpt">{{ r.excerpt }}</p>
                <div class="review-pros-cons">
                  <div class="pros">
                    <h4>Pros</h4>
                    <ul>
                      @for (p of r.pros; track p) {
                        <li>{{ p }}</li>
                      }
                    </ul>
                  </div>
                  <div class="cons">
                    <h4>Cons</h4>
                    <ul>
                      @for (c of r.cons; track c) {
                        <li>{{ c }}</li>
                      }
                    </ul>
                  </div>
                </div>
                <div class="review-footer">
                  <span class="author">by {{ r.author }}</span>
                  <span class="date">{{ r.date }}</span>
                  <span class="helpful">
                    <mat-icon>thumb_up</mat-icon> {{ r.helpful }} found helpful
                  </span>
                  <span class="tags">
                    @for (tag of r.tags.slice(0, 3); track tag) {
                      <mat-chip [removable]="true" (removed)="r.tags = r.tags.filter(t => t !== tag)">{{ tag }}</mat-chip>
                    }
                  </span>
                </div>
              </li>
            }
          </ul>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No reviews yet. Be the first to review a model!</p>

    <section class="write-section">
      <h2>Write a Review</h2>
      <p class="write-intro">Share your experience with a model — help others make informed decisions.</p>
      <button mat-flat-button color="primary" href="/community/reviews/write">
        <mat-icon>edit</mat-icon> Write a Review
      </button>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .categories { display: flex; flex-direction: column; gap: 24px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 12px;
      padding-bottom: 8px; border-bottom: var(--ai-border); }
    .review-list { list-style: none; padding: 0; margin: 0; }
    .review-card { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 16px; margin-bottom: 8px; }
    .review-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
    .review-model { font-weight: 600; color: var(--ai-text); text-decoration: none; font-size: 14px;
      flex: 1; }
    .review-model:hover { color: var(--ai-accent); }
    .stars { display: flex; gap: 2px; }
    .stars mat-icon { font-size: 16px; color: var(--ai-text-faint); }
    .stars mat-icon.filled { color: #f5a623; }
    .rating-num { font-size: 12px; color: var(--ai-text-muted); }
    .review-title { display: block; font-weight: 500; color: var(--ai-text); text-decoration: none;
      font-size: 15px; margin-bottom: 4px; }
    .review-title:hover { color: var(--ai-accent); }
    .review-excerpt { color: var(--ai-text-muted); margin: 0 0 12px; font-size: 13px; line-height: 1.5; }
    .review-pros-cons { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; }
    .pros h4, .cons h4 { font-size: 12px; margin: 0 0 4px; color: var(--ai-text-muted);
      text-transform: uppercase; letter-spacing: 0.05em; }
    .pros ul { margin: 0; padding-left: 16px; font-size: 13px; color: var(--ai-text); }
    .pros li { margin-bottom: 2px; }
    .cons ul { margin: 0; padding-left: 16px; font-size: 13px; color: var(--ai-text-muted); }
    .cons li { margin-bottom: 2px; }
    .review-footer { display: flex; gap: 12px; align-items: center; font-size: 12px; color: var(--ai-text-faint);
      flex-wrap: wrap; }
    .author { color: var(--ai-text-muted); }
    .date { color: var(--ai-text-faint); }
    .helpful { display: flex; align-items: center; gap: 4px; color: var(--ai-text-muted); }
    .tags { display: flex; gap: 4px; flex-wrap: wrap; margin-left: auto; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .write-section { margin-top: 32px; padding: 24px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); text-align: center; }
    .write-section h2 { font-size: 20px; margin: 0 0 6px; }
    .write-intro { color: var(--ai-text-muted); margin: 0 0 16px; }
  `]
})
export class ReviewsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  categories = signal<ReviewCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: ReviewCategory[] = [
      {
        name: 'Top Rated',
        reviews: [
          { id: 'rv1', modelSlug: 'qwen2.5-72b', modelName: 'Qwen 2.5 72B', rating: 4, title: 'Solid all-rounder, beats GPT-4o on many tasks', excerpt: 'Impressed with the coding and reasoning performance. Comparable to GPT-4o on most benchmarks I care about at a fraction of the price.', pros: ['Excellent value', 'Strong coding', 'Good multilingual'], cons: ['Context window could be larger', 'Slower than some competitors'], author: 'AI_Evaluator', date: '2d ago', helpful: 34, tags: ['qwen', 'value', 'coding'] },
          { id: 'rv2', modelSlug: 'deepseek-r1', modelName: 'DeepSeek R1', rating: 5, title: 'Reasoning breakthrough — genuinely new capability', excerpt: 'The chain-of-thought reasoning is noticeably better than anything before it. Solving complex logic problems that stumped GPT-4o.', pros: ['Best reasoning', 'Open weights available', 'Strong math'], cons: ['Slower inference', 'Verbose outputs'], author: 'ReasoningFan', date: '5d ago', helpful: 52, tags: ['reasoning', 'deepseek', 'r1'] },
          { id: 'rv3', modelSlug: 'gpt-4o', modelName: 'GPT-4o', rating: 4, title: 'Great all-around but the price is steep', excerpt: 'Versatile, fast, and reliable. The multimodal capabilities are genuinely useful. But the cost per token adds up quickly for production use.', pros: ['Fast', 'Multimodal', 'Reliable'], cons: ['Expensive', 'Knowledge cutoff'], author: 'CloudUser', date: '1d ago', helpful: 28, tags: ['gpt', 'multimodal', 'cloud'] },
          { id: 'rv4', modelSlug: 'llama-3.3-70b', modelName: 'Llama 3.3 70B', rating: 4, title: 'Best open-weight model for general use', excerpt: 'The 70B is remarkably capable. Fine-tuned versions rival proprietary models on many tasks. Self-hosting is viable at this scale.', pros: ['Open weights', 'Strong general capability', 'Large ecosystem'], cons: ['Large VRAM requirement', 'Not as good at coding'], author: 'OpenSourceDev', date: '3d ago', helpful: 41, tags: ['llama', 'open', '70b'] },
        ]
      },
    ];
    this.categories.set(seed);
    this.loading.set(false);
  }
}
