import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

export interface TutorialItem {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  readTime: string;
  tags: string[];
  modelSlugs?: string[];
  link: string;
}

export interface TutorialCategory {
  name: string;
  tutorials: TutorialItem[];
}

@Component({
  selector: 'ai-tutorials',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatOptionModule],
  template: `
    <header class="sec-head">
      <h1>Tutorials</h1>
      <p class="sub">Step-by-step guides — run models locally, build RAG pipelines, optimize inference (§27).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search tutorials</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search tutorials, topics…">
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Difficulty</mat-label>
          <mat-select [value]="difficulty()" (selectionChange)="difficulty.set($event.value); load()">
            <mat-option value="">All levels</mat-option>
            <mat-option value="beginner">Beginner</mat-option>
            <mat-option value="intermediate">Intermediate</mat-option>
            <mat-option value="advanced">Advanced</mat-option>
          </mat-select>
        </mat-form-field>
        <button mat-stroked-button (click)="load()" [disabled]="loading()">
          <mat-icon>search</mat-icon> Filter
        </button>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading tutorials…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="grid" *ngIf="c.tutorials.length">
            @for (t of c.tutorials; track t.id) {
              <li class="card">
                <a [routerLink]="['/learn/tutorials', t.id]" class="card-link">
                  <h3>{{ t.title }}</h3>
                  <p class="excerpt">{{ t.excerpt }}</p>
                  <div class="meta">
                    <span class="diff diff-{{ t.difficulty }}">{{ t.difficulty }}</span>
                    <span class="read-time"><mat-icon>schedule</mat-icon>{{ t.readTime }}</span>
                    <span class="tags">
                      @for (tag of t.tags.slice(0, 3); track tag) {
                        <span class="tag">{{ tag }}</span>
                      }
                    </span>
                  </div>
                </a>
              </li>
            }
          </ul>
          <p *ngIf="!c.tutorials.length" class="empty">No tutorials yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No tutorials available.</p>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .toolbar { display: flex; gap: 12px; margin: 16px 0; align-items: flex-start; flex-wrap: wrap; }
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
    .diff { padding: 2px 8px; border-radius: 10px; text-transform: capitalize; font-size: 11px; }
    .diff-beginner { background: #e6f7e6; color: #1a7d1a; }
    .diff-intermediate { background: #fff3e0; color: #b45309; }
    .diff-advanced { background: #fce4ec; color: #b71c1c; }
    .read-time { display: flex; align-items: center; gap: 4px; color: var(--ai-text-faint); }
    .tags { display: flex; gap: 4px; flex-wrap: wrap; }
    .tag { background: var(--ai-surface-elevated); padding: 1px 6px; border-radius: 4px;
      color: var(--ai-text-muted); font-size: 11px; }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class TutorialsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  query = signal('');
  difficulty = signal('');
  loading = signal(true);
  error = signal('');
  categories = signal<TutorialCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: TutorialCategory[] = [
      {
        name: 'Getting Started',
        tutorials: [
          { id: 't1', title: 'Your First Local LLM in 10 Minutes', excerpt: 'Download a quantized model, install Ollama or LM Studio, and run your first inference — no GPU required.', category: 'beginner', difficulty: 'beginner', readTime: '10 min', tags: ['ollama', 'beginner', 'local'], modelSlugs: ['llama-3.2-3b', 'qwen2.5-3b'], link: '/learn/tutorials/t1' },
          { id: 't2', title: 'Choosing the Right Model for Your Task', excerpt: 'A pragmatic guide to matching model size, context, and capability to your use case budget.', category: 'beginner', difficulty: 'beginner', readTime: '8 min', tags: ['guide', 'comparison'], link: '/learn/tutorials/t2' },
          { id: 't3', title: 'Understanding Context Windows', excerpt: 'What context windows actually mean, how they affect cost and quality, and when to chunk vs. extend.', category: 'beginner', difficulty: 'beginner', readTime: '6 min', tags: ['guide', 'context'], link: '/learn/tutorials/t3' },
        ]
      },
      {
        name: 'Running Models Locally',
        tutorials: [
          { id: 't4', title: 'Run Qwen 2.5 7B on a Laptop with No GPU', excerpt: 'Quantize to Q4_K_M, set up llama.cpp, and get usable inference on a consumer laptop.', category: 'local', difficulty: 'beginner', readTime: '15 min', tags: ['qwen', 'quantization', 'llamacpp'], modelSlugs: ['qwen2.5-7b'], link: '/learn/tutorials/t4' },
          { id: 't5', title: 'Build a RAG Pipeline with LlamaIndex', excerpt: 'Index your documents, build a query engine, and ground LLM answers in your own data — end to end.', category: 'rag', difficulty: 'intermediate', readTime: '25 min', tags: ['rag', 'llamaindex', 'python'], link: '/learn/tutorials/t5' },
          { id: 't6', title: 'Ollama vs LM Studio vs llama.cpp', excerpt: 'Side-by-side comparison of the three most popular local LLM runtimes — tradeoffs, performance, and when to use each.', category: 'local', difficulty: 'intermediate', readTime: '12 min', tags: ['comparison', 'local', 'runtime'], link: '/learn/tutorials/t6' },
          { id: 't7', title: 'Quantization Explained: Q4, Q5, Q6, FP8', excerpt: 'What quantization levels mean, how they trade quality for memory, and how to pick the right one for your hardware.', category: 'local', difficulty: 'intermediate', readTime: '18 min', tags: ['quantization', 'guide', 'vram'], link: '/learn/tutorials/t7' },
        ]
      },
      {
        name: 'Advanced Inference',
        tutorials: [
          { id: 't8', title: 'Serving Multiple Models with vLLM', excerpt: 'Set up vLLM to serve multiple models concurrently, configure GPU memory partitioning, and benchmark throughput.', category: 'serving', difficulty: 'advanced', readTime: '30 min', tags: ['vllm', 'serving', 'gpu'], link: '/learn/tutorials/t8' },
          { id: 't9', title: 'Speculative Decoding for Faster Inference', excerpt: 'Use a small draft model to accelerate a larger target model — how it works, when it helps, and setup guide.', category: 'serving', difficulty: 'advanced', readTime: '20 min', tags: ['speculative', 'inference', 'speed'], link: '/learn/tutorials/t9' },
          { id: 't10', title: 'Fine-Tuning a Small Model on Your Data', excerpt: 'Fine-tune a 7B model on a custom dataset using LoRA — data prep, training config, eval, and deployment.', category: 'training', difficulty: 'advanced', readTime: '40 min', tags: ['finetune', 'lora', 'training'], link: '/learn/tutorials/t10' },
        ]
      },
      {
        name: 'Cost Optimization',
        tutorials: [
          { id: 't11', title: 'Cut Your API Costs by 60% with Smart Routing', excerpt: 'Route requests to the cheapest capable model, cache frequent answers, and fallback gracefully when providers are down.', category: 'cost', difficulty: 'intermediate', readTime: '14 min', tags: ['routing', 'cost', 'api'], link: '/learn/tutorials/t11' },
          { id: 't12', title: 'Free Tier Maximization Guide', excerpt: 'Strategies for using free tiers across providers — rate limits, rotation, and when to upgrade.', category: 'cost', difficulty: 'intermediate', readTime: '10 min', tags: ['free', 'cost', 'api'], link: '/learn/tutorials/t12' },
        ]
      },
    ];
    let filtered = seed;
    const q = this.query().toLowerCase().trim();
    const d = this.difficulty();
    if (q || d) {
      filtered = seed.map(cat => ({
        ...cat,
        tutorials: cat.tutorials.filter(t => {
          const matchQ = !q || t.title.toLowerCase().includes(q) || t.excerpt.toLowerCase().includes(q) || t.tags.some(tag => tag.toLowerCase().includes(q));
          const matchD = !d || t.difficulty === d;
          return matchQ && matchD;
        })
      }));
    }
    this.categories.set(filtered);
    this.loading.set(false);
  }
}
