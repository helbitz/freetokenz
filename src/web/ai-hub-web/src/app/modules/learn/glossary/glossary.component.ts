import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface GlossaryTerm {
  term: string;
  definition: string;
  category: string;
  related: string[];
}

export interface GlossaryCategory {
  name: string;
  terms: GlossaryTerm[];
}

@Component({
  selector: 'ai-glossary',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  template: `
    <header class="sec-head">
      <h1>Glossary</h1>
      <p class="sub">AI and LLM terminology explained — jargon, acronyms, and concepts demystified (§28).</p>
      <div class="toolbar">
        <mat-form-field appearance="outline" style="flex:1">
          <mat-label>Search glossary</mat-label>
          <input matInput [value]="query()" (input)="query.set($any($event.target).value)" (keyup.enter)="load()" #q
                 placeholder="Search terms…">
        </mat-form-field>
        <button mat-stroked-button (click)="load()" [disabled]="loading()">
          <mat-icon>search</mat-icon> Search
        </button>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading glossary…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="grid" *ngIf="categories().length">
      @for (c of categories(); track c.name) {
        <section class="cat">
          <h2>{{ c.name }}</h2>
          <dl class="terms" *ngIf="c.terms.length">
            @for (t of c.terms; track t.term) {
              <div class="term">
                <dt>{{ t.term }}</dt>
                <dd>{{ t.definition }}</dd>
                @if (t.related.length) {
                  <div class="related">
                    Related: @for (r of t.related; track r) { <a [routerLink]="['/learn/glossary']" [queryParams]="{q: r}">{{ r }}</a> }
                  </div>
                }
              </div>
            }
          </dl>
          <p *ngIf="!c.terms.length" class="empty">No terms in this category.</p>
        </section>
      }
    </div>
    <p *ngIf="!categories().length && !loading()" class="empty-main">No glossary terms available.</p>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .toolbar { display: flex; gap: 12px; margin: 16px 0; align-items: flex-start; }
    .cat { margin-bottom: 28px; }
    .cat h2 { font-size: 18px; letter-spacing: -0.01em; margin: 0 0 12px;
      padding-bottom: 8px; border-bottom: var(--ai-border); }
    .terms { margin: 0; }
    .term { margin-bottom: 14px; padding-bottom: 14px; border-bottom: 1px solid var(--ai-border-subtle); }
    .term:last-child { border-bottom: none; }
    dt { font-weight: 600; font-size: 14px; margin-bottom: 4px; color: var(--ai-text); }
    dd { margin: 0 0 6px; color: var(--ai-text-muted); font-size: 14px; line-height: 1.7; }
    .related { font-size: 12px; color: var(--ai-text-faint); }
    .related a { color: var(--ai-accent); text-decoration: none; margin-right: 8px; }
    .related a:hover { text-decoration: underline; }
    .empty { color: var(--ai-text-faint); font-style: italic; font-size: 13px; margin: 8px 0; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
  `]
})
export class GlossaryComponent implements OnInit {
  private readonly http = inject(HttpClient);
  query = signal('');
  loading = signal(true);
  error = signal('');
  categories = signal<GlossaryCategory[]>([]);

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    const seed: GlossaryCategory[] = [
      {
        name: 'Model Basics',
        terms: [
          { term: 'LLM (Large Language Model)', definition: 'A neural network trained on massive text corpora to predict the next token. Modern LLMs use the transformer architecture and can perform a wide range of language tasks via prompting.', category: 'basics', related: ['transformer', 'tokens'] },
          { term: 'Transformer', definition: 'The dominant neural network architecture for LLMs. Uses self-attention to process sequences in parallel. Introduced in "Attention Is All You Need" (2017).', category: 'basics', related: ['attention', 'llm'] },
          { term: 'Tokens', definition: 'The unit of text LLMs process. A token is roughly 4 characters or 0.75 words in English. Pricing is per token; context windows are measured in tokens.', category: 'basics', related: ['context window', 'prompt'] },
          { term: 'Context Window', definition: 'The maximum number of tokens a model can process in a single request, including both input and generated output. Larger windows enable longer documents but cost more memory.', category: 'basics', related: ['tokens', 'kv-cache'] },
          { term: 'Parameters', definition: 'The learnable weights in a model. More parameters generally mean more capability but also higher compute and memory requirements. Model size is often quoted in billions of parameters (B).', category: 'basics', related: ['quantization', 'training'] },
        ]
      },
      {
        name: 'Inference',
        terms: [
          { term: 'Inference', definition: 'The process of running a trained model to generate predictions or text. Distinct from training — inference is the "using" phase.', category: 'inference', related: ['training', 'serving'] },
          { term: 'KV Cache', definition: 'Key-Value cache: stores the attention keys and values from previous tokens during generation, avoiding recomputation. Dominates GPU memory for long contexts and large batch sizes.', category: 'inference', related: ['context window', 'attention'] },
          { term: 'Quantization', definition: 'Representing model weights with fewer bits (e.g., 4-bit instead of 16-bit) to reduce memory and speed up inference. Common formats: GGUF Q4/Q5, GPTQ, AWQ, FP8, INT4.', category: 'inference', related: ['gguf', 'gptq', 'memory'] },
          { term: 'GGUF', definition: 'A file format for storing quantized LLMs optimized for efficient CPU and GPU inference. Used by llama.cpp, Ollama, and many desktop runners.', category: 'inference', related: ['quantization', 'llamacpp'] },
          { term: 'Speculative Decoding', definition: 'A technique using a small "draft" model to propose tokens, verified in parallel by a larger target model — can speed up inference 2-3x when the draft is good.', category: 'inference', related: ['inference', 'speed'] },
        ]
      },
      {
        name: 'Training & Alignment',
        terms: [
          { term: 'Training (Pre-training)', definition: 'The initial phase where a model learns from a massive corpus by predicting the next token. Produces the base model before any instruction tuning.', category: 'training', related: ['sft', 'rlhf'] },
          { term: 'SFT (Supervised Fine-Tuning)', definition: 'Further training a base model on curated instruction-response pairs to improve helpfulness, formatting, and task performance.', category: 'training', related: ['rlhf', 'lora'] },
          { term: 'RLHF (Reinforcement Learning from Human Feedback)', definition: 'Aligning models using human preference data — typically involving a reward model trained on comparisons, then optimizing the policy via PPO or similar.', category: 'training', related: ['dpo', 'alignment'] },
          { term: 'DPO (Direct Preference Optimization)', definition: 'A simpler alternative to RLHF that directly optimizes on preference pairs without a separate reward model — now widely used for alignment.', category: 'training', related: ['rlhf', 'alignment'] },
          { term: 'LoRA (Low-Rank Adaptation)', definition: 'A parameter-efficient fine-tuning method that adds small low-rank matrices to frozen weights, dramatically reducing trainable parameters and memory.', category: 'training', related: ['qlora', 'finetune'] },
        ]
      },
      {
        name: 'Deployment',
        terms: [
          { term: 'Serving', definition: 'Running a model to serve inference requests — involves the runtime, batching strategy, hardware, and scaling. Examples: vLLM, TGI, llama.cpp server.', category: 'deployment', related: ['inference', 'vllm'] },
          { term: 'RAG (Retrieval-Augmented Generation)', definition: 'Augmenting LLM generation with retrieved external knowledge — typically embedding documents, storing in a vector DB, and fetching relevant context at query time.', category: 'deployment', related: ['vector-db', 'embedding'] },
          { term: 'Vector Database', definition: 'A database optimized for storing and searching high-dimensional embeddings — used in RAG to find documents similar to a query. Examples: Qdrant, Milvus, Weaviate, pgvector.', category: 'deployment', related: ['rag', 'embedding'] },
          { term: 'Embedding', definition: 'A dense vector representation of text (or other data) that captures semantic meaning — similar items have nearby vectors. Used for search, clustering, and RAG retrieval.', category: 'deployment', related: ['rag', 'vector-db'] },
        ]
      },
      {
        name: 'Evaluation',
        terms: [
          { term: 'Benchmark', definition: 'A standardized test suite measuring model performance on specific tasks — e.g., MMLU for knowledge, HumanEval for code, GSM8K for math. Used to compare models objectively.', category: 'evaluation', related: ['mmlu', 'eval'] },
          { term: 'MMLU', definition: 'Massive Multitask Language Understanding — a benchmark of 57 subjects (STEM, humanities, social sciences) testing expert-level knowledge and reasoning.', category: 'evaluation', related: ['benchmark', 'eval'] },
          { term: 'Elo Rating', definition: 'A rating system from chess adapted to rank models by pairwise comparison — used by LMSYS Chatbot Arena. Higher Elo means the model tends to win more head-to-head votes.', category: 'evaluation', related: ['leaderboard', 'benchmark'] },
          { term: 'Hallucination', definition: 'When a model generates plausible-sounding but factually incorrect information. A major challenge for LLMs, especially on niche or recent topics.', category: 'evaluation', related: ['rag', 'grounding'] },
        ]
      },
      {
        name: 'API & Pricing',
        terms: [
          { term: 'API (Application Programming Interface)', definition: 'How applications talk to model providers over the network — typically REST endpoints with JSON payloads. Providers expose chat completions, embeddings, and other endpoints.', category: 'api', related: ['provider', 'endpoint'] },
          { term: 'Endpoint', definition: 'A specific URL on a provider\'s API that performs a function — e.g., /v1/chat/completions for chat, /v1/embeddings for embeddings. Different endpoints may have different pricing.', category: 'api', related: ['api', 'provider'] },
          { term: 'Rate Limit', definition: 'The maximum number of requests or tokens per minute/hour that a provider allows. Varies by tier — free tiers have stricter limits than paid plans.', category: 'api', related: ['free-tier', 'pricing'] },
          { term: 'Tokenizer', definition: 'The component that converts text to tokens (encoding) and back (decoding). Different models use different tokenizers — the same text can tokenize differently across models, affecting cost and context usage.', category: 'api', related: ['tokens', 'context window'] },
        ]
      },
    ];
    const q = this.query().toLowerCase().trim();
    let filtered = q ? seed.map(cat => ({
      ...cat,
      terms: cat.terms.filter(t => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q) || t.related.some(r => r.toLowerCase().includes(q)))
    })).filter(cat => cat.terms.length) : seed;
    this.categories.set(filtered);
    this.loading.set(false);
  }
}
