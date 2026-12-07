import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'ai-help',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, MatExpansionModule],
  template: `
    <header class="sec-head">
      <h1>Help & Support</h1>
      <p class="sub">FAQ, troubleshooting guides, and community support resources (§29).</p>
    </header>

    <mat-accordion class="faq">
      <mat-expansion-panel expanded>
        <mat-expansion-panel-header>
          <mat-panel-title>Getting Started</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <h3>How do I run a model locally?</h3>
          <p>Install a local runtime like Ollama, LM Studio, or llama.cpp. Download a quantized model (GGUF format), then run it in the runtime. Our <a routerLink="/local-ai/can-i-run-it">Can I Run It?</a> tool helps check if your hardware is sufficient.</p>
          <h3>What's the difference between API and local models?</h3>
          <p>API models run on provider servers — you pay per token but get access to the latest models without hardware. Local models run on your own hardware — free to use but require sufficient GPU/RAM and you manage the setup.</p>
          <h3>How do I choose which model to use?</h3>
          <p>Use our <a routerLink="/discover/rankings">Rankings</a> to compare models by quality, value, and reliability. Consider your use case (coding, reasoning, creative writing), budget, and whether you need local or cloud access.</p>
        </div>
      </mat-expansion-panel>

      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Troubleshooting</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <h3>My local model is too slow — what can I do?</h3>
          <p>Try a smaller model, use a more aggressive quantization (Q4 instead of Q5), enable speculative decoding, or use a runtime optimized for your hardware (vLLM for GPU, llama.cpp for CPU). Check <a routerLink="/local-ai/vram-calculator">VRAM Calculator</a> for memory requirements.</p>
          <h3>I'm getting rate limited on an API — why?</h3>
          <p>Free tiers have strict rate limits. Try rotating between providers, caching frequent responses, or upgrading to a paid tier. Our <a routerLink="/discover/free-ai">Free AI</a> directory shows current free tier limits.</p>
          <h3>The model is hallucinating — how do I reduce that?</h3>
          <p>Use RAG to ground answers in your data, provide clear examples in your prompt, ask the model to cite sources, or use a model known for lower hallucination rates. For critical tasks, verify outputs independently.</p>
        </div>
      </mat-expansion-panel>

      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Community</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <h3>Where can I ask questions?</h3>
          <p>Visit our <a routerLink="/community/discussions">Discussions</a> forum — the community is active and helpful. You can also check our <a routerLink="/learn/glossary">Glossary</a> for terminology or <a routerLink="/learn/tutorials">Tutorials</a> for step-by-step guides.</p>
          <h3>How do I submit a benchmark?</h3>
          <p>Go to the <a routerLink="/community/benchmarks">Benchmarks</a> page and click "Submit Benchmark". We verify submissions with sufficient sample sizes and cross-check against known results.</p>
          <h3>Can I write a review?</h3>
          <p>Yes! Visit <a routerLink="/community/reviews">Reviews</a> and click "Write a Review". Honest, balanced reviews help everyone make better decisions.</p>
        </div>
      </mat-expansion-panel>

      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Technical</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <h3>What hardware do I need for local inference?</h3>
          <p>For small models (1-7B), 8GB VRAM is enough at Q4 quantization. For 13-70B models, 24GB+ VRAM is recommended. CPU inference works for smaller models but is slow. Use our <a routerLink="/local-ai/vram-calculator">VRAM Calculator</a> and <a routerLink="/local-ai/hardware">Hardware</a> pages for specifics.</p>
          <h3>What quantization should I use?</h3>
          <p>Q4_K_M is a good balance of quality and size for most models. Q5_K_M if you have the VRAM. Q2/Q3 save space but lose noticeable quality. Q6/Q8 are near-lossless but large. See our <a routerLink="/learn/glossary" [queryParams]="{q: 'quantization'}">quantization glossary</a>.</p>
          <h3>How does token pricing work?</h3>
          <p>Providers charge per 1M tokens (input and output separately). Output tokens are usually more expensive. Use our <a routerLink="/compare/pricing">Pricing Comparison</a> to see costs across providers.</p>
        </div>
      </mat-expansion-panel>
    </mat-accordion>

    <section class="resources">
      <h2>Additional Resources</h2>
      <div class="resource-grid">
        <a routerLink="/learn/tutorials" class="resource-card">
          <mat-icon>school</mat-icon>
          <h3>Tutorials</h3>
          <p>Step-by-step guides for common tasks</p>
        </a>
        <a routerLink="/learn/guides" class="resource-card">
          <mat-icon>menu_book</mat-icon>
          <h3>Guides</h3>
          <p>Deep-dive references and best practices</p>
        </a>
        <a routerLink="/learn/model-wiki" class="resource-card">
          <mat-icon>library_books</mat-icon>
          <h3>Model Wiki</h3>
          <p>Reference encyclopedia for models</p>
        </a>
        <a routerLink="/learn/glossary" class="resource-card">
          <mat-icon>spellcheck</mat-icon>
          <h3>Glossary</h3>
          <p>AI and LLM terminology explained</p>
        </a>
        <a routerLink="/community/discussions" class="resource-card">
          <mat-icon>forum</mat-icon>
          <h3>Discussions</h3>
          <p>Ask questions and get help</p>
        </a>
        <a routerLink="/discover/rankings" class="resource-card">
          <mat-icon>trending_up</mat-icon>
          <h3>Rankings</h3>
          <p>Compare models by quality and value</p>
        </a>
      </div>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .faq { display: flex; flex-direction: column; gap: 8px; margin-bottom: 32px; }
    .faq-body h3 { font-size: 15px; margin: 0 0 6px; color: var(--ai-text); }
    .faq-body p { color: var(--ai-text-muted); margin: 0 0 12px; font-size: 14px; line-height: 1.6; }
    .faq-body a { color: var(--ai-accent); text-decoration: none; }
    .faq-body a:hover { text-decoration: underline; }
    .resources { margin-top: 32px; }
    .resources h2 { font-size: 22px; letter-spacing: -0.02em; margin: 0 0 16px; }
    .resource-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
    .resource-card { display: block; background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); padding: 16px; text-decoration: none; color: inherit; transition: border-color 0.2s; }
    .resource-card:hover { border-color: var(--ai-accent); }
    .resource-card mat-icon { font-size: 28px; color: var(--ai-accent); margin-bottom: 8px; }
    .resource-card h3 { font-size: 15px; margin: 0 0 4px; color: var(--ai-text); }
    .resource-card p { color: var(--ai-text-muted); margin: 0; font-size: 13px; }
  `]
})
export class HelpComponent {}
