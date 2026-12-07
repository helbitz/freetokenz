import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

export interface AgentItem {
  id: string;
  name: string;
  description: string;
  category: string;
  providerSlug: string;
  providerName: string;
  link: string;
  open: boolean;
  free: boolean;
  api: boolean;
}

export interface AgentCategory {
  name: string;
  agents: AgentItem[];
}

@Component({
  selector: 'ai-agents',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, StatusBadge, FreshnessBadge],
  template: `
    <header class="sec-head">
      <h1>AI Agents</h1>
      <p class="sub">Agent directory — autonomous agents, multi-agent frameworks, and agentic workflows (§21).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search agents</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search agents, tasks…">
        </mat-form-field>
        <button mat-stroked-button (click)="load()" [disabled]="loading()">
          <mat-icon>search</mat-icon> Search
        </button>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading agents…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="groups().length">
      @for (g of groups(); track g.name) {
        <section class="cat">
          <h2>{{ g.name }}</h2>
          <ul class="grid" *ngIf="g.agents.length">
            @for (a of g.agents; track a.id) {
              <li class="card">
                <div class="card-head">
                  <a [routerLink]="['/discover/agents', a.id]" class="name">{{ a.name }}</a>
                  <span class="badges">
                    <ai-status-badge [kind]="a.api ? 'api' : 'link'" [label]="a.api ? 'API' : 'Link'"></ai-status-badge>
                    <ai-freshness-badge [fresh]="a.free ? 'fresh' : 'stale'"></ai-freshness-badge>
                  </span>
                </div>
                <p class="desc">{{ a.description }}</p>
                <div class="card-foot">
                  <span class="provider">{{ a.providerName }}</span>
                  <a [href]="a.link" target="_blank" rel="noopener" class="link">Visit →</a>
                </div>
              </li>
            }
          </ul>
          <p *ngIf="!g.agents.length" class="empty">No agents in this category yet.</p>
        </section>
      }
    </div>
    <p *ngIf="!groups().length && !loading()" class="empty-main">No agent directories found. Check back soon.</p>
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
export class AgentsComponent implements OnInit {
  private readonly http = inject(HttpClient);
  loading = signal(true);
  error = signal('');
  query = signal('');
  groups = signal<AgentCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: AgentCategory[] = [
      {
        name: 'Coding Agents',
        agents: [
          { id: 'cline', name: 'CLINE', description: 'Open-source autonomous coding agent for VS Code — perceives workspace, plans tasks, edits files, runs terminal commands, and self-corrects via shell feedback.', category: 'coding', providerSlug: 'cline', providerName: 'Cline', link: 'https://cline.bot', api: false, free: true, open: true },
          { id: 'cursor-agent', name: 'Cursor Agent', description: 'AI-native editor with inline edit, multi-file agent that understands entire codebase and executes multi-step edits across files.', category: 'coding', providerSlug: 'cursor', providerName: 'Anysphere', link: 'https://cursor.com', api: false, free: false, open: false },
          { id: 'windsurf-cascade', name: 'Windsurf Cascade', description: 'Flow-aware agent that maintains context across files and editor actions — writes, edits, runs code, and fixes errors inline.', category: 'coding', providerSlug: 'windsurf', providerName: 'Codeium', link: 'https://windsurf.com', api: false, free: false, open: false },
          { id: 'devin', name: 'Devin', description: 'Autonomous AI software engineer — plans, writes code, debugs, and ships features end-to-end in a sandboxed environment.', category: 'coding', providerSlug: 'cognition', providerName: 'Cognition', link: 'https://devin.ai', api: false, free: false, open: false },
        ]
      },
      {
        name: 'Multi-Agent Frameworks',
        agents: [
          { id: 'autogen', name: 'AutoGen', description: 'Microsoft framework orchestrating multi-agent conversations — group chats, role-playing agents, tool use, and human-in-the-loop workflows.', category: 'framework', providerSlug: 'microsoft', providerName: 'Microsoft', link: 'https://microsoft.github.io/autogen', api: false, free: true, open: true },
          { id: 'camel-ai', name: 'CAMEL', description: 'Open-source multi-agent framework for role-playing conversations, collaborative problem-solving, and scaling agent evaluations.', category: 'framework', providerSlug: 'camel-ai', providerName: 'CAMEL-AI', link: 'https://camel-ai.org', api: false, free: true, open: true },
          { id: 'langgraph', name: 'LangGraph', description: 'LangChain library for building stateful multi-actor applications — cyclic graphs, human-in-the-loop checkpoints, and long-running agent memory.', category: 'framework', providerSlug: 'langchain', providerName: 'LangChain', link: 'https://langchain.com/langgraph', api: true, free: true, open: false },
          { id: 'crewai', name: 'CrewAI', description: 'Multi-agent orchestration framework where agents have roles, goals, and tools — collaborative task execution with sequential and hierarchical processes.', category: 'framework', providerSlug: 'crewai', providerName: 'CrewAI', link: 'https://crewai.com', api: false, free: true, open: true },
        ]
      },
      {
        name: 'Agentic Workflows / RAG',
        agents: [
          { id: 'langflow', name: 'Langflow', description: 'Open-source UI for building LLM flows visually — compose prompts, chains, RAG pipelines, and agents via drag-and-drop graph editor.', category: 'workflow', providerSlug: 'langflow', providerName: 'Langflow', link: 'https://langflow.dev', api: false, free: true, open: true },
          { id: 'flowise', name: 'Flowise', description: 'Drag-and-drop LLM app builder supporting RAG, agents, tool-calling chat models, and vector store integrations — no-code flow editor.', category: 'workflow', providerSlug: 'flowise', providerName: 'Flowise', link: 'https://flowiseai.com', api: false, free: true, open: true },
          { id: 'openai-assistants', name: 'OpenAI Assistants API', description: 'Build AI assistants with function calling, file search, code interpreter, and knowledge retrieval — managed agent runtime.', category: 'workflow', providerSlug: 'openai', providerName: 'OpenAI', link: 'https://platform.openai.com/docs/assistants', api: true, free: false, open: false },
        ]
      },
      {
        name: 'Research & Exploration Agents',
        agents: [
          { id: 'perplexity-sonar', name: 'Perplexity Sonar', description: 'Real-time search agent that cites sources inline — answers grounded in live web results with inline citations.', category: 'research', providerSlug: 'perplexity', providerName: 'Perplexity', link: 'https://perplexity.ai', api: true, free: false, open: false },
          { id: 'gremlin-ai', name: 'Gremlin AI', description: 'Agentic research assistant that plans multi-step investigations, reads papers, and synthesizes findings across documents.', category: 'research', providerSlug: 'gremlin', providerName: 'Gremlin', link: 'https://gremlin.ai', api: false, free: true, open: false },
        ]
      },
    ];
    this.groups.set(seed);
    this.loading.set(false);
  }
}
