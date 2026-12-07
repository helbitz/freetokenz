import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface WikiEntry {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  lastUpdated: string;
  readTime: string;
  tags: string[];
  link: string;
}

export interface WikiCategory {
  name: string;
  entries: WikiEntry[];
}

@Component({
  selector: 'ai-wiki',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  template: `
    <header class="sec-head">
      <h1>Model Wiki</h1>
      <p class="sub">Reference encyclopedia for AI models — architectures, capabilities, quirks, and known limitations (§28).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search wiki</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search models, architectures…">
        </mat-form-field>
        <button mat-stroked-button (click)="load()" [disabled]="loading()">
          <mat-icon>search</mat-icon> Search
        </button>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading wiki…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="grid" *ngIf="c.entries.length">
            @for (e of c.entries; track e.id) {
              <li class="card">
                <a [routerLink]="['/learn/model-wiki', e.id]" class="card-link">
                  <h3>{{ e.title }}</h3>
                  <p class="excerpt">{{ e.excerpt }}</p>
                  <div class="meta">
                    <span class="updated"><mat-icon>update</mat-icon>{{ e.lastUpdated }}</span>
                    <span class="read-time"><mat-icon>schedule</mat-icon>{{ e.readTime }}</span>
                    <span class="tags">
                      @for (tag of e.tags.slice(0, 3); track tag) {
                        <span class="tag">{{ tag }}</span>
                      }
                    </span>
                  </div>
                </a>
              </li>
            }
          </ul>
          <p *ngIf="!c.entries.length" class="empty">No wiki entries yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No wiki entries available.</p>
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
    .updated, .read-time { display: flex; align-items: center; gap: 4px; color: var(--ai-text-faint); }
    .tags { display: flex; gap: 4px; flex-wrap: wrap; }
    .tag { background: var(--ai-surface-elevated); padding: 1px 6px; border-radius: 4px;
      color: var(--ai-text-muted); font-size: 11px; }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class WikiComponent implements OnInit {
  private readonly http = inject(HttpClient);
  query = signal('');
  loading = signal(true);
  error = signal('');
  categories = signal<WikiCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: WikiCategory[] = [
      {
        name: 'Architectures',
        entries: [
          { id: 'w1', title: 'Transformer Architecture', excerpt: 'The foundational architecture behind modern LLMs — attention, feed-forward layers, positional encoding, and how variants differ.', category: 'architecture', lastUpdated: '2 days ago', readTime: '18 min', tags: ['transformer', 'architecture', 'fundamentals'], link: '/learn/model-wiki/w1' },
          { id: 'w2', title: 'Mixture of Experts (MoE)', excerpt: 'How MoE models route tokens through sparse expert subnetworks — efficiency gains, routing mechanisms, and the tradeoff vs dense models.', category: 'architecture', lastUpdated: '5 days ago', readTime: '12 min', tags: ['moe', 'architecture', 'efficiency'], link: '/learn/model-wiki/w2' },
          { id: 'w3', title: 'RWKV & RNN-Like Transformers', excerpt: 'State-space and recurrent-inspired architectures that achieve transformer-quality results with linear-time inference — RWKV, Mamba, Hyena.', category: 'architecture', lastUpdated: '1 week ago', readTime: '15 min', tags: ['rnn', 'mamba', 'architecture'], link: '/learn/model-wiki/w3' },
        ]
      },
      {
        name: 'Training Methods',
        entries: [
          { id: 'w4', title: 'Supervised Fine-Tuning (SFT)', excerpt: 'How SFT works — dataset preparation, loss functions, overfitting risks, and when fine-tuning beats prompt engineering.', category: 'training', lastUpdated: '3 days ago', readTime: '14 min', tags: ['finetune', 'training', 'sft'], link: '/learn/model-wiki/w4' },
          { id: 'w5', title: 'LoRA & QLoRA', excerpt: 'Low-Rank Adaptation — how parameter-efficient fine-tuning works, when it\'s enough, and how QLoRA adds quantization for memory-constrained training.', category: 'training', lastUpdated: '1 week ago', readTime: '16 min', tags: ['lora', 'qlora', 'training'], link: '/learn/model-wiki/w5' },
          { id: 'w6', title: 'RLHF & Preference Optimization', excerpt: 'From PPO-based RLHF to DPO, ORPO, and KTO — how models are aligned to human preferences and the tradeoffs of each method.', category: 'training', lastUpdated: '2 weeks ago', readTime: '20 min', tags: ['rlhf', 'dpo', 'alignment'], link: '/learn/model-wiki/w6' },
        ]
      },
      {
        name: 'Model Families',
        entries: [
          { id: 'w7', title: 'Llama Family', excerpt: 'Meta\'s open model lineage — architectural evolution across Llama 1, 2, 3, 3.1, 3.2, and 4, plus the ecosystem of fine-tunes and quantizations.', category: 'models', lastUpdated: '1 day ago', readTime: '12 min', tags: ['llama', 'meta', 'open-models'], link: '/learn/model-wiki/w7' },
          { id: 'w8', title: 'Qwen Family', excerpt: 'Alibaba\'s model family — Qwen 2.5, Qwen 3, MoE variants, and the strong multilingual and coding capabilities across the lineup.', category: 'models', lastUpdated: '3 days ago', readTime: '10 min', tags: ['qwen', 'alibaba', 'open-models'], link: '/learn/model-wiki/w8' },
          { id: 'w9', title: 'Gemini Family', excerpt: 'Google\'s multimodal models — Gemini 1.5, 2.0, Flash, Pro, and Ultra — long context, multimodal inputs, and API availability.', category: 'models', lastUpdated: '4 days ago', readTime: '11 min', tags: ['gemini', 'google', 'multimodal'], link: '/learn/model-wiki/w9' },
        ]
      },
      {
        name: 'Inference & Quantization',
        entries: [
          { id: 'w10', title: 'KV Cache & Inference Memory', excerpt: 'How the key-value cache works during generation, why it dominates memory at long contexts, and techniques to reduce its footprint.', category: 'inference', lastUpdated: '6 days ago', readTime: '14 min', tags: ['kv-cache', 'inference', 'memory'], link: '/learn/model-wiki/w10' },
          { id: 'w11', title: 'Quantization Formats Guide', excerpt: 'GGUF, GPTQ, AWQ, EXL2, FP8, INT4 — what each format means, tooling support, quality tradeoffs, and how to pick.', category: 'inference', lastUpdated: '3 days ago', readTime: '12 min', tags: ['quantization', 'gguf', 'gptq'], link: '/learn/model-wiki/w11' },
        ]
      },
    ];
    const q = this.query().toLowerCase().trim();
    let filtered = q ? seed.map(cat => ({
      ...cat,
      entries: cat.entries.filter(e => e.title.toLowerCase().includes(q) || e.excerpt.toLowerCase().includes(q) || e.tags.some(t => t.toLowerCase().includes(q)))
    })).filter(cat => cat.entries.length) : seed;
    this.categories.set(filtered);
    this.loading.set(false);
  }
}
