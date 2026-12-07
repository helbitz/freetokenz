import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ShowItem {
  id: string;
  title: string;
  description: string;
  author: string;
  tags: string[];
  likes: number;
  comments: number;
  mediaType: 'video' | 'code' | 'demo' | 'post';
  link?: string;
  created: string;
}

export interface ShowCategory {
  name: string;
  items: ShowItem[];
}

@Component({
  selector: 'ai-show-and-tell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <header class="sec-head">
      <h1>Show & Tell</h1>
      <p class="sub">Share what you've built with AI — demos, projects, experiments, and wins (§30).</p>
      <p class="sub-note">Show off your projects, get feedback, and inspire others in the community.</p>
    </header>

    <p *ngIf="loading()" class="muted">Loading posts…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <ul class="show-list" *ngIf="c.items.length">
            @for (s of c.items; track s.id) {
              <li class="show-card" [class.video]="s.mediaType === 'video'" [class.code]="s.mediaType === 'code'">
                <div class="show-media-icon">
                  @switch (s.mediaType) {
                    @case ('video') { <mat-icon>play_circle</mat-icon> }
                    @case ('code') { <mat-icon>code</mat-icon> }
                    @case ('demo') { <mat-icon>view_in_ar</mat-icon> }
                    @default { <mat-icon>article</mat-icon> }
                  }
                </div>
                <div class="show-content">
                  <a [routerLink]="['/community/show-and-tell', s.id]" class="show-title">{{ s.title }}</a>
                  <p class="show-desc">{{ s.description }}</p>
                  <div class="show-meta">
                    <span class="author">by {{ s.author }}</span>
                    <span class="created">{{ s.created }}</span>
                    <div class="show-stats">
                      <span class="stat"><mat-icon>thumb_up</mat-icon> {{ s.likes }}</span>
                      <span class="stat"><mat-icon>chat</mat-icon> {{ s.comments }}</span>
                    </div>
                  </div>
                </div>
              </li>
            }
          </ul>
          <p *ngIf="!c.items.length" class="empty">No posts yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No posts yet. Share what you've built!</p>

    <section class="share-section">
      <h2>Share Your Project</h2>
      <p class="share-intro">Built something cool with AI? Show it off to the community.</p>
      <button mat-flat-button color="primary" href="/community/show-and-tell/write">
        <mat-icon>add</mat-icon> Share a Project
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
    .show-list { list-style: none; padding: 0; margin: 0; }
    .show-card { display: flex; gap: 14px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); padding: 14px; margin-bottom: 8px; }
    .show-card.video { border-left: 3px solid var(--ai-accent); }
    .show-card.code { border-left: 3px solid #6366f1; }
    .show-media-icon { width: 42px; height: 42px; border-radius: 8px;
      background: var(--ai-surface-elevated); display: flex; align-items: center;
      justify-content: center; flex-shrink: 0; }
    .show-media-icon mat-icon { font-size: 24px; color: var(--ai-text-muted); }
    .show-card.video .show-media-icon { background: var(--ai-accent-weak); }
    .show-media-icon mat-icon { color: var(--ai-accent); }
    .show-card.code .show-media-icon mat-icon { color: #6366f1; }
    .show-content { flex: 1; min-width: 0; }
    .show-title { display: block; font-weight: 600; color: var(--ai-text);
      text-decoration: none; font-size: 15px; margin-bottom: 4px; }
    .show-title:hover { color: var(--ai-accent); }
    .show-desc { color: var(--ai-text-muted); margin: 0 0 8px; font-size: 13px; line-height: 1.5;
      display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      overflow: hidden; }
    .show-meta { display: flex; gap: 12px; align-items: center; font-size: 12px;
      color: var(--ai-text-faint); flex-wrap: wrap; }
    .author { color: var(--ai-text-muted); }
    .created { color: var(--ai-text-faint); }
    .show-stats { display: flex; gap: 12px; }
    .stat { display: flex; align-items: center; gap: 4px; color: var(--ai-text-muted); }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .share-section { margin-top: 32px; padding: 24px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); text-align: center; }
    .share-section h2 { font-size: 20px; margin: 0 0 6px; }
    .share-intro { color: var(--ai-text-muted); margin: 0 0 16px; }
  `]
})
export class ShowAndTellComponent implements OnInit {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  categories = signal<ShowCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: ShowCategory[] = [
      {
        name: 'Projects',
        items: [
          { id: 'st1', title: 'AI-Powered Recipe Generator', description: 'Built a full-stack app that generates recipes from whatever ingredients you have in your fridge. Uses local Qwen 2.5 7B for inference.', author: 'chef_dev', tags: ['recipe', 'fullstack', 'local'], likes: 45, comments: 12, mediaType: 'demo', link: 'https://recipe-ai-demo.example.com', created: '2d ago' },
          { id: 'st2', title: 'Local RAG System for My Documents', description: 'Indexed 10k pages of my company docs with pgvector + LlamaIndex. Finds answers in seconds instead of digging through folders.', author: 'knowledge_worker', tags: ['rag', 'local', 'productivity'], likes: 38, comments: 8, mediaType: 'code', link: 'https://github.com/example/rag-system', created: '4d ago' },
          { id: 'st3', title: 'Automated Code Reviewer Bot', description: 'Fine-tuned a small model to review PR descriptions and flag potential issues. Running as a GitHub Action on our repo.', author: 'devops_engineer', tags: ['automation', 'finetune', 'github'], likes: 29, comments: 6, mediaType: 'post', created: '6d ago' },
        ]
      },
      {
        name: 'Experiments',
        items: [
          { id: 'st4', title: 'Testing 10 Models on the Same Prompt', description: 'Side-by-side comparison of how different models respond to the same set of creative writing prompts. Fascinating differences in style.', author: 'prompt_scientist', tags: ['comparison', 'creative', 'evaluation'], likes: 67, comments: 23, mediaType: 'video', link: 'https://youtube.com/watch/example', created: '1d ago' },
          { id: 'st5', title: 'Running Llama 3.3 70B on My Gaming Laptop', description: 'Detailed write-up of quantization setup, VRAM management, and actual inference quality on a RTX 4070 — with benchmark numbers.', author: 'hardware_dweeb', tags: ['hardware', 'quantization', 'benchmark'], likes: 52, comments: 19, mediaType: 'post', created: '3d ago' },
        ]
      },
      {
        name: 'Wins & Tips',
        items: [
          { id: 'st6', title: 'Cut Our API Costs 60% with Model Routing', description: 'Implemented smart routing that sends simple queries to cheaper models and complex ones to the best model. Detailed cost breakdown included.', author: 'cost_optimize', tags: ['cost', 'routing', 'optimization'], likes: 73, comments: 15, mediaType: 'post', created: '2d ago' },
          { id: 'st7', title: 'My Prompt Library for Data Extraction', description: 'Curated set of prompts that reliably extract structured data from messy text. Sharing the library so others can reuse and improve.', author: 'prompt_engineer', tags: ['prompts', 'extraction', 'library'], likes: 34, comments: 9, mediaType: 'code', link: 'https://github.com/example/prompt-library', created: '5d ago' },
        ]
      },
    ];
    this.categories.set(seed);
    this.loading.set(false);
  }
}
