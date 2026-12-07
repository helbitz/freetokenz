import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface GuideItem {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  tags: string[];
  link: string;
}

export interface GuideCategory {
  name: string;
  guides: GuideItem[];
}

@Component({
  selector: 'ai-guides',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  template: `
    <header class="sec-head">
      <h1>Guides</h1>
      <p class="sub">Deep-dive guides and references — inference, cost, deployment, best practices (§27).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search guides</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search topics…">
        </mat-form-field>
        <button mat-stroked-button (click)="load()" [disabled]="loading()">
          <mat-icon>search</mat-icon> Search
        </button>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading guides…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="grid" *ngIf="c.guides.length">
            @for (g of c.guides; track g.id) {
              <li class="card">
                <a [routerLink]="['/learn/guides', g.id]" class="card-link">
                  <h3>{{ g.title }}</h3>
                  <p class="excerpt">{{ g.excerpt }}</p>
                  <div class="meta">
                    <span class="read-time"><mat-icon>schedule</mat-icon>{{ g.readTime }}</span>
                    <span class="tags">
                      @for (tag of g.tags.slice(0, 3); track tag) {
                        <span class="tag">{{ tag }}</span>
                      }
                    </span>
                  </div>
                </a>
              </li>
            }
          </ul>
          <p *ngIf="!c.guides.length" class="empty">No guides yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No guides available.</p>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .toolbar { display: flex; gap: 12px; margin: 16px 0; align-items: flex-start; }
    .cat { margin-bottom: 28px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 12px;
      padding-bottom: 8px; border-bottom: var(--ai-border); }
    .grid { display: grid; gap: 12px; }
    .card { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; }
    .card-link { display: block; text-decoration: none; color: inherit; }
    .card-link h3 { font-size: 15px; margin: 0 0 4px; color: var(--ai-text); }
    .card-link:hover h3 { color: var(--ai-accent); }
    .excerpt { color: var(--ai-text-muted); margin: 0 0 10px; font-size: 13px; line-height: 1.5; }
    .meta { display: flex; gap: 12px; align-items: center; font-size: 12px; flex-wrap: wrap; }
    .read-time { display: flex; align-items: center; gap: 4px; color: var(--ai-text-faint); }
    .tags { display: flex; gap: 4px; flex-wrap: wrap; }
    .tag { background: var(--ai-surface-elevated); padding: 1px 6px; border-radius: 4px;
      color: var(--ai-text-muted); font-size: 11px; }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class GuidesComponent implements OnInit {
  private readonly http = inject(HttpClient);
  query = signal('');
  loading = signal(true);
  error = signal('');
  categories = signal<GuideCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: GuideCategory[] = [
      {
        name: 'Inference & Serving',
        guides: [
          { id: 'g1', title: 'Production Inference Checklist', excerpt: 'What to verify before deploying a model to production — latency budgets, fallback chains, monitoring, and cost caps.', category: 'serving', readTime: '12 min', tags: ['serving', 'production', 'checklist'], link: '/learn/guides/g1' },
          { id: 'g2', title: 'Choosing a Serving Runtime', excerpt: 'vLLM vs TGI vs llama.cpp vs Ollama — runtime selection guide by workload type, hardware, and scale.', category: 'serving', readTime: '15 min', tags: ['serving', 'comparison', 'runtime'], link: '/learn/guides/g2' },
          { id: 'g3', title: 'GPU Memory Planning for Inference', excerpt: 'How to calculate VRAM needs for inference: model weights, KV cache, batch size, and overhead — with worked examples.', category: 'serving', readTime: '14 min', tags: ['gpu', 'vram', 'planning'], link: '/learn/guides/g3' },
        ]
      },
      {
        name: 'Cost & Pricing',
        guides: [
          { id: 'g4', title: 'Understanding Token Pricing', excerpt: 'How providers price tokens, the difference between input/output pricing, and how to estimate costs for real workloads.', category: 'cost', readTime: '10 min', tags: ['pricing', 'cost', 'guide'], link: '/learn/guides/g4' },
          { id: 'g5', title: 'Free Tier Strategies', excerpt: 'How to make the most of free tiers across providers — rotation, caching, and knowing when each tier runs out.', category: 'cost', readTime: '8 min', tags: ['free', 'cost', 'strategy'], link: '/learn/guides/g5' },
          { id: 'g6', title: 'Cost Comparison: API vs Self-Hosted', excerpt: 'Break-even analysis for self-hosting vs API — when the hardware capex pays off and when it doesn\'t.', category: 'cost', readTime: '16 min', tags: ['cost', 'self-hosting', 'analysis'], link: '/learn/guides/g6' },
        ]
      },
      {
        name: 'RAG & Knowledge',
        guides: [
          { id: 'g7', title: 'Building a Production RAG System', excerpt: 'Chunking strategies, embedding model selection, vector store choices, and retrieval quality evaluation.', category: 'rag', readTime: '22 min', tags: ['rag', 'production', 'vectors'], link: '/learn/guides/g7' },
          { id: 'g8', title: 'Retrieval Strategies Compared', excerpt: 'Naive RAG vs HyDE vs step-back vs multi-query — when each retrieval strategy wins and when they hurt.', category: 'rag', readTime: '14 min', tags: ['rag', 'retrieval', 'comparison'], link: '/learn/guides/g8' },
        ]
      },
      {
        name: 'Security & Privacy',
        guides: [
          { id: 'g9', title: 'What You Should Never Send to an API', excerpt: 'Data classification guide — PII, secrets, proprietary data, and regulatory constraints when choosing cloud vs local inference.', category: 'security', readTime: '10 min', tags: ['privacy', 'security', 'guide'], link: '/learn/guides/g9' },
          { id: 'g10', title: 'Local-First AI for Sensitive Workloads', excerpt: 'How to keep data local — hardware requirements, model selection, and the tradeoffs vs cloud APIs for confidential use cases.', category: 'security', readTime: '12 min', tags: ['privacy', 'local', 'security'], link: '/learn/guides/g10' },
        ]
      },
    ];
    const q = this.query().toLowerCase().trim();
    let filtered = q ? seed.map(cat => ({
      ...cat,
      guides: cat.guides.filter(g => g.title.toLowerCase().includes(q) || g.excerpt.toLowerCase().includes(q) || g.tags.some(t => t.toLowerCase().includes(q)))
    })).filter(cat => cat.guides.length) : seed;
    this.categories.set(filtered);
    this.loading.set(false);
  }
}
