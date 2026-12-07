import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface BenchmarkSubmission {
  id: string;
  title: string;
  modelSlug: string;
  modelName: string;
  benchmark: string;
  score: number;
  submitter: string;
  submittedAt: string;
  sampleSize: number;
  verified: boolean;
}

export interface BenchmarkCategory {
  name: string;
  benchmarks: BenchmarkSubmission[];
}

@Component({
  selector: 'ai-benchmarks',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <header class="sec-head">
      <h1>Benchmarks</h1>
      <p class="sub">Community-submitted benchmarks — compare real-world model performance (§22, §30).</p>
      <p class="sub-note">Submitted by the community, ranked by sample size and recency. Scores are normalized per benchmark for comparison.</p>
    </header>

    <p *ngIf="loading()" class="muted">Loading benchmarks…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="bench-list" *ngIf="c.benchmarks.length">
            @for (b of c.benchmarks; track b.id) {
              <li class="bench-item">
                <div class="bench-rank">#{{ b.score }}</div>
                <div class="bench-info">
                  <a [routerLink]="['/discover/models', b.modelSlug]" class="bench-model">{{ b.modelName }}</a>
                  <span class="bench-bench">{{ b.benchmark }}</span>
                  <span class="bench-meta">
                    <span class="submitter">by {{ b.submitter }}</span>
                    <span class="submitted">{{ b.submittedAt }}</span>
                    @if (b.verified) {
                      <span class="verified"><mat-icon>check_circle</mat-icon>Verified</span>
                    }
                  </span>
                </div>
                <div class="bench-score">
                  <span class="score-val">{{ b.score }}</span>
                  <span class="sample-size">{{ b.sampleSize }} samples</span>
                </div>
              </li>
            }
          </ul>
          <p *ngIf="!c.benchmarks.length" class="empty">No benchmarks submitted yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No benchmarks yet. Submit your own!</p>

    <section class="submit-section">
      <h2>Submit a Benchmark</h2>
      <p class="submit-intro">Have you benchmarked a model on a real task? Share your results with the community.</p>
      <button mat-flat-button color="primary" href="/community/benchmarks/submit">
        <mat-icon>add</mat-icon> Submit Benchmark
      </button>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .sub-note { color: var(--ai-text-faint); font-size: 13px; margin: 0; }
    .grid { display: grid; gap: 24px; }
    .cat { margin-bottom: 8px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 12px;
      padding-bottom: 8px; border-bottom: var(--ai-border); }
    .bench-list { list-style: none; padding: 0; margin: 0; }
    .bench-item { display: flex; align-items: center; gap: 16px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); padding: 12px 14px; margin-bottom: 8px; }
    .bench-rank { width: 48px; height: 48px; border-radius: 50%; background: var(--ai-accent-weak);
      color: var(--ai-accent); display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 14px; }
    .bench-info { flex: 1; min-width: 0; }
    .bench-model { display: block; font-weight: 600; color: var(--ai-text); text-decoration: none;
      font-size: 14px; margin-bottom: 2px; }
    .bench-model:hover { color: var(--ai-accent); }
    .bench-bench { color: var(--ai-text-muted); font-size: 13px; }
    .bench-meta { display: flex; gap: 12px; font-size: 12px; color: var(--ai-text-faint); margin-top: 4px;
      flex-wrap: wrap; }
    .submitter { color: var(--ai-text-muted); }
    .submitted { color: var(--ai-text-faint); }
    .verified { display: flex; align-items: center; gap: 4px; color: #1a7d1a; font-size: 11px; }
    .verified mat-icon { font-size: 16px; }
    .bench-score { text-align: right; }
    .score-val { display: block; font-size: 20px; font-weight: 700; color: var(--ai-text); }
    .sample-size { font-size: 11px; color: var(--ai-text-faint); }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .submit-section { margin-top: 32px; padding: 24px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); text-align: center; }
    .submit-section h2 { font-size: 20px; margin: 0 0 6px; }
    .submit-intro { color: var(--ai-text-muted); margin: 0 0 16px; }
  `]
})
export class BenchmarksComponent implements OnInit {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  categories = signal<BenchmarkCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: BenchmarkCategory[] = [
      {
        name: 'Coding',
        benchmarks: [
          { id: 'b1', title: 'Python Coding', modelSlug: 'qwen2.5-coder-32b', modelName: 'Qwen 2.5 Coder 32B', benchmark: 'HumanEval+', score: 92, submitter: 'dev_user', submittedAt: '3d ago', sampleSize: 164, verified: true },
          { id: 'b2', title: 'JavaScript Coding', modelSlug: 'llama-3.3-70b', modelName: 'Llama 3.3 70B', benchmark: 'HumanEval+', score: 88, submitter: 'js_dev', submittedAt: '5d ago', sampleSize: 164, verified: false },
          { id: 'b3', title: 'SQL Generation', modelSlug: 'gpt-4o', modelName: 'GPT-4o', benchmark: 'Spider', score: 94, submitter: 'data_team', submittedAt: '1d ago', sampleSize: 200, verified: true },
        ]
      },
      {
        name: 'Reasoning & Knowledge',
        benchmarks: [
          { id: 'b4', title: 'MMLU (General Knowledge)', modelSlug: 'gemini-2.0-flash', modelName: 'Gemini 2.0 Flash', benchmark: 'MMLU', score: 88, submitter: 'eval_team', submittedAt: '2d ago', sampleSize: 14000, verified: true },
          { id: 'b5', title: 'Math (GSM8K)', modelSlug: 'qwen2.5-72b', modelName: 'Qwen 2.5 72B', benchmark: 'GSM8K', score: 96, submitter: 'math_fan', submittedAt: '4d ago', sampleSize: 1319, verified: true },
          { id: 'b6', title: 'Logic Puzzles', modelSlug: 'deepseek-r1', modelName: 'DeepSeek R1', benchmark: 'LogicBench', score: 91, submitter: 'logic_lover', submittedAt: '6d ago', sampleSize: 500, verified: false },
        ]
      },
      {
        name: 'Speed & Efficiency',
        benchmarks: [
          { id: 'b7', title: 'Tokens/sec ( consumer GPU)', modelSlug: 'qwen2.5-7b-q4', modelName: 'Qwen 2.5 7B Q4', benchmark: 'Ing-score', score: 185, submitter: 'local_runner', submittedAt: '1d ago', sampleSize: 5, verified: true },
          { id: 'b8', title: 'First Token Latency', modelSlug: 'gpt-4o-mini', modelName: 'GPT-4o Mini', benchmark: 'TTFT', score: 142, submitter: 'latency_ninja', submittedAt: '2d ago', sampleSize: 100, verified: true },
        ]
      },
    ];
    this.categories.set(seed);
    this.loading.set(false);
  }
}
