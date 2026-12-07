import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';


export interface DiscussionThread {
  id: string;
  title: string;
  author: string;
  category: string;
  replies: number;
  lastActivity: string;
  tags: string[];
}

export interface DiscussionCategory {
  name: string;
  threads: DiscussionThread[];
}

@Component({
  selector: 'ai-discussions',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <header class="sec-head">
      <h1>Discussions</h1>
      <p class="sub">Community discussions — ask questions, share tips, compare experiences (§29).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search discussions</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search topics…">
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Category</mat-label>
          <mat-select [value]="category()" (selectionChange)="category.set($event.value); load()">
            <mat-option value="">All</mat-option>
            <mat-option *ngFor="let c of categoryNames" [value]="c">{{ c }}</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading discussions…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="categories" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="thread-list">
            @for (t of c.threads; track t.id) {
              <li class="thread">
                <a [routerLink]="['/community/discussions', t.id]" class="thread-title">
                  {{ t.title }}
                  <span class="reply-count">{{ t.replies }} repl.</span>
                </a>
                <div class="thread-meta">
                  <span class="author">by {{ t.author }}</span>
                  <span class="last-active">{{ t.lastActivity }}</span>
                  <span class="tags">
                    @for (tag of t.tags.slice(0, 2); track tag) {
                      <span class="tag">{{ tag }}</span>
                    }
                  </span>
                </div>
              </li>
            }
          </ul>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No discussions yet. Be the first to start one!</p>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .toolbar { display: flex; gap: 12px; margin: 16px 0; align-items: flex-start; }
    .categories { display: flex; flex-direction: column; gap: 24px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 12px;
      padding-bottom: 8px; border-bottom: var(--ai-border); }
    .thread-list { list-style: none; padding: 0; margin: 0; }
    .thread { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 12px 14px; margin-bottom: 8px; }
    .thread-title { display: block; text-decoration: none; color: var(--ai-text);
      font-weight: 600; font-size: 14px; margin-bottom: 6px; }
    .thread-title:hover { color: var(--ai-accent); }
    .reply-count { font-weight: 400; color: var(--ai-text-muted); font-size: 13px; margin-left: 8px; }
    .thread-meta { display: flex; gap: 12px; align-items: center; font-size: 12px; color: var(--ai-text-faint);
      flex-wrap: wrap; }
    .author { color: var(--ai-text-muted); }
    .last-active { color: var(--ai-text-faint); }
    .tags { display: flex; gap: 4px; flex-wrap: wrap; margin-left: auto; }
    .tag { background: var(--ai-surface-elevated); padding: 1px 6px; border-radius: 4px;
      color: var(--ai-text-muted); font-size: 11px; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class DiscussionsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  query = signal('');
  category = signal('');
  loading = signal(true);
  error = signal('');
  categories = signal<DiscussionCategory[]>([]);

  readonly categoryNames = ['General', 'Local AI', 'Cloud APIs', 'Hardware', 'RAG', 'Fine-tuning', 'Pricing', 'Show & Tell'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.http.get<{ data: DiscussionCategory[] }>('/api/discussions').subscribe({ next: (res) => { this.categories.set(res.data); this.loading.set(false); }, error: () => { this.loading.set(false); } });
    return;
    const seed: DiscussionCategory[] = [
      {
        name: 'General',
        threads: [
          { id: 'd1', title: 'Best open-weight model for summarization in 2026?', author: 'user123', category: 'General', replies: 14, lastActivity: '2h ago', tags: ['summarization', 'open-models'] },
          { id: 'd2', title: 'Is it worth upgrading from Llama 3.2 to 3.3?', author: 'ai-fan', category: 'General', replies: 8, lastActivity: '5h ago', tags: ['llama', 'comparison'] },
          { id: 'd3', title: 'What are you actually using LLMs for day to day?', author: 'curious_dev', category: 'General', replies: 42, lastActivity: '1d ago', tags: ['poll', 'use-cases'] },
        ]
      },
      {
        name: 'Local AI',
        threads: [
          { id: 'd4', title: 'Ollama keeps crashing on my M2 — anyone else?', author: 'macuser', category: 'Local AI', replies: 5, lastActivity: '3h ago', tags: ['ollama', 'macos', 'bug'] },
          { id: 'd5', title: 'Running 70B models on a single RTX 3090 — is it viable?', author: 'gpu_newbie', category: 'Local AI', replies: 23, lastActivity: '12h ago', tags: ['vram', 'quantization', '3090'] },
          { id: 'd6', title: 'Best quantization for coding tasks?', author: 'coder_dev', category: 'Local AI', replies: 11, lastActivity: '1d ago', tags: ['quantization', 'coding', 'q4'] },
        ]
      },
      {
        name: 'Cloud APIs',
        threads: [
          { id: 'd7', title: 'Anthropic pricing vs OpenAI — which is cheaper for long contexts?', author: 'cost_conscious', category: 'Cloud APIs', replies: 19, lastActivity: '4h ago', tags: ['pricing', 'anthropic', 'openai'] },
          { id: 'd8', title: 'Google Gemini free tier — what are the real limits?', author: 'gemini_experimenter', category: 'Cloud APIs', replies: 7, lastActivity: '8h ago', tags: ['gemini', 'free-tier', 'google'] },
        ]
      },
      {
        name: 'Hardware',
        threads: [
          { id: 'd9', title: 'Building a local LLM box — GPU recommendations under $1000?', author: 'builder_dave', category: 'Hardware', replies: 31, lastActivity: '2d ago', tags: ['gpu', 'budget', 'build'] },
          { id: 'd10', title: 'How much VRAM does Qwen 2.5 72B need at Q4?', author: 'quant_asker', category: 'Hardware', replies: 16, lastActivity: '1d ago', tags: ['qwen', 'vram', 'quantization'] },
        ]
      },
    ];
    const q = this.query().toLowerCase().trim();
    const cat = this.category();
    let filtered = seed.map(c => ({
      ...c,
      threads: cat ? c.threads.filter(t => t.category === cat) : c.threads
    })).filter(c => c.threads.length);
    if (q) {
      filtered = filtered.map(c => ({
        ...c,
        threads: c.threads.filter(t => t.title.toLowerCase().includes(q) || t.tags.some(tg => tg.toLowerCase().includes(q)))
      })).filter(c => c.threads.length);
    }
    this.categories.set(filtered);
    this.loading.set(false);
  }
}
