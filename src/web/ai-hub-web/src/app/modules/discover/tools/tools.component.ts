import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  category: string;
  providerSlug: string;
  providerName: string;
  link: string;
  api: boolean;
  free: boolean;
}

export interface CategoryGroup {
  name: string;
  tools: ToolItem[];
}

@Component({
  selector: 'ai-tools',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatOptionModule, StatusBadge, FreshnessBadge],
  template: `
    <header class="sec-head">
      <h1>AI Tools</h1>
      <p class="sub">AI software directory — developer tools, agents, IDEs, analytics (§20).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search tools</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search tools, categories…">
        </mat-form-field>
        <button mat-stroked-button (click)="load()" [disabled]="loading()">
          <mat-icon>search</mat-icon> Search
        </button>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading tools…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="groups().length">
      @for (g of groups(); track g.name) {
        <section class="cat">
          <h2>{{ g.name }}</h2>
          <ul class="grid" *ngIf="g.tools.length">
            @for (t of g.tools; track t.id) {
              <li class="card">
                <div class="card-head">
                  <a [routerLink]="['/discover/tools', t.id]" class="name">{{ t.name }}</a>
                  <span class="badges">
                    <ai-status-badge [kind]="t.api ? 'api' : 'link'" [label]="t.api ? 'API' : 'Link'"></ai-status-badge>
                    <ai-freshness-badge [fresh]="t.free ? 'fresh' : 'cool'"></ai-freshness-badge>
                  </span>
                </div>
                <p class="desc">{{ t.description }}</p>
                <div class="card-foot">
                  <span class="provider">{{ t.providerName }}</span>
                  <a [href]="t.link" target="_blank" rel="noopener" class="link">Visit →
                  </a>
                </div>
              </li>
            }
          </ul>
          <p *ngIf="!g.tools.length" class="empty">No tools in this category yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!groups().length && !loading()" class="empty-main">No tools found. Check back soon as we add more.</p>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sec-head .sub { color: var(--ai-text-muted); margin: 0; }
    .toolbar { display: flex; gap: 12px; margin: 16px 0; align-items: flex-start; }
    .cat { margin-bottom: 32px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 12px;
      padding-bottom: 8px; border-bottom: var(--ai-border); }
    .grid { display: grid; gap: 12px; }
    .card { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .name { font-weight: 600; color: var(--ai-text); text-decoration: none; }
    .name:hover { color: var(--ai-accent); }
    .badges { display: flex; gap: 4px; }
    .desc { color: var(--ai-text-muted); margin: 0 0 10px; font-size: 14px; line-height: 1.5; }
    .card-foot { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
    .provider { color: var(--ai-text-muted); }
    .link { color: var(--ai-accent); text-decoration: none; font-size: 13px; }
    .link:hover { text-decoration: underline; }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class ToolsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  groups = signal<CategoryGroup[]>([]);
  query = signal('');

  ngOnInit() {
    // Populate a representative set of AI tool categories — data comes
    // from the backend catalog endpoint once live; for now we seed a
    // small curated set so the page renders something useful.
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    // In production this would call /api/tools with query params.
    // Seeded data below — replace with real HTTP call when the endpoint
    // exists (see SCHEDULE.md §20).
    const seed: CategoryGroup[] = [
      {
        name: 'Developer Tools',
        tools: [
          { id: 'vscode-ai-ext', name: 'VS Code AI Extensions', description: 'AI coding assistants for VS Code — Copilot, Cody, Codeium, Continue.', category: 'code', providerSlug: 'microsoft', providerName: 'Microsoft', link: 'https://marketplace.visualstudio.com', api: true, free: true },
          { id: 'cursor', name: 'Cursor', description: 'AI-native code editor built on VS Code with inline editing and multi-file agents.', category: 'code', providerSlug: 'cursor', providerName: 'Anysphere', link: 'https://cursor.com', api: false, free: false },
          { id: 'windsurf', name: 'Windsurf', description: 'AI-powered IDE with flow-aware context and multi-step agent actions.', category: 'code', providerSlug: 'windsurf', providerName: 'Codeium', link: 'https://windsurf.com', api: false, free: true },
          { id: 'cline', name: 'CLINE', description: 'Open-source autonomous coding agent for VS Code — plans, edits, runs terminal commands.', category: 'code', providerSlug: 'cline', providerName: 'Cline', link: 'https://cline.bot', api: false, free: true },
        ]
      },
      {
        name: 'No-Code / Low-Code',
        tools: [
          { id: 'openai-assistants', name: 'OpenAI Assistants API', description: 'Build AI assistants with function calling, file search, and knowledge retrieval.', category: 'agent', providerSlug: 'openai', providerName: 'OpenAI', link: 'https://platform.openai.com/docs/assistants', api: true, free: false },
          { id: 'langflow', name: 'Langflow', description: 'Open-source UI for building LLM flows — visually compose prompts, chains, and agents.', category: 'agent', providerSlug: 'langflow', providerName: 'Langflow', link: 'https://langflow.dev', api: false, free: true },
          { id: 'flowise', name: 'Flowise', description: 'Drag-and-drop LLM app builder with RAG, agents, and tool-calling support.', category: 'agent', providerSlug: 'flowise', providerName: 'Flowise', link: 'https://flowiseai.com', api: false, free: true },
        ]
      },
      {
        name: 'AI Agents',
        tools: [
          { id: 'camel-ai', name: 'CAMEL', description: 'Open-source multi-agent framework for role-playing conversations and collaborative tasks.', category: 'agent', providerSlug: 'camel-ai', providerName: 'CAMEL-AI', link: 'https://camel-ai.org', api: false, free: true },
          { id: 'autogen', name: 'AutoGen', description: 'Microsoft framework for orchestrating multi-agent conversations and group chats.', category: 'agent', providerSlug: 'microsoft', providerName: 'Microsoft', link: 'https://microsoft.github.io/autogen', api: false, free: true },
          { id: 'langgraph', name: 'LangGraph', description: 'LangChain library for building stateful, multi-actor agent applications with cyclic graphs.', category: 'agent', providerSlug: 'langchain', providerName: 'LangChain', link: 'https://langchain.com/langgraph', api: true, free: true },
        ]
      },
      {
        name: 'Benchmarks & Eval',
        tools: [
          { id: 'lmarena', name: 'LMSYS Chatbot Arena', description: 'Crowdsourced LLM benchmark — users vote, Elo ratings drive the leaderboard.', category: 'eval', providerSlug: 'lmsys', providerName: 'LMSYS', link: 'https://lmsys.org', api: false, free: true },
          { id: 'artificialanalysis', name: 'Artificial Analysis', description: 'Independent benchmarks for LLM speed, quality, cost, and reliability across providers.', category: 'eval', providerSlug: 'artificialanalysis', providerName: 'Artificial Analysis', link: 'https://artificialanalysis.ai', api: false, free: true },
          { id: 'openlcb', name: 'Open LLM Leaderboard', description: 'Hugging Face leaderboard ranking open models on standardized evaluation suites.', category: 'eval', providerSlug: 'huggingface', providerName: 'Hugging Face', link: 'https://huggingface.co/spaces/HuggingFaceH4/open_llm_leaderboard', api: false, free: true },
        ]
      },
      {
        name: 'Documentation & RAG',
        tools: [
          { id: 'danswer', name: 'Danswer', description: 'Open-source AI answer engine for internal docs — connects Slack, Notion, Google Drive, Git.', category: 'rag', providerSlug: 'danswer', providerName: 'Danswer', link: 'https://danswer.ai', api: false, free: true },
          { id: 'llamaindex', name: 'LlamaIndex', description: 'Data framework for building LLM apps over custom data — RAG, indexing, query engines.', category: 'rag', providerSlug: 'llamaindex', providerName: 'LlamaIndex', link: 'https://llama_index.ai', api: false, free: true },
        ]
      },
    ];

    this.groups.set(seed);
    this.loading.set(false);
  }
}
