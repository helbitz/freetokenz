import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'ai-troubleshooting',
  standalone: true,
  imports: [CommonModule, RouterLink, MatExpansionModule, MatButtonModule, MatIconModule],
  template: `
    <header class="sec-head">
      <h1>Troubleshooting</h1>
      <p class="sub">Common issues and fixes — local inference, API problems, and connectivity (§27).</p>
    </header>

    <mat-accordion class="ts-faq">
      <mat-expansion-panel expanded>
        <mat-expansion-panel-header>
          <mat-panel-title>Local Inference Issues</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <div class="ts-item">
            <h3>Out of Memory (OOM) errors</h3>
            <p><strong>Symptoms:</strong> Inference crashes with "CUDA out of memory" or equivalent.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Use a smaller model or more aggressive quantization (Q4 instead of Q5)</li>
              <li>Reduce batch size — run inference with batch size 1</li>
              <li>Clear the KV cache between requests if you don't need context continuity</li>
              <li>Try CPU inference as a fallback — much slower but uses system RAM</li>
              <li>Check VRAM usage: our <a routerLink="/local-ai/vram-calculator">VRAM Calculator</a> shows requirements</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Slow inference / low tokens per second</h3>
            <p><strong>Symptoms:</strong> Inference is much slower than expected for your hardware.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Ensure you're using a runtime optimized for your hardware (vLLM for GPU, llama.cpp for CPU)</li>
              <li>Check if you're using a format that's fast on your hardware — GGUF on CPU, GPTQ/AWQ on GPU</li>
              <li>Enable cuBLAS or appropriate backend for your GPU</li>
              <li>Reduce context length — longer contexts are significantly slower</li>
              <li>Try speculative decoding with a good draft model</li>
              <li>Use INT8 or FP16 inference if your GPU supports it and quality is acceptable</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Model won't load / weights corrupted</h3>
            <p><strong>Symptoms:</strong> Model fails to load, outputs garbage, or crashes during download.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Re-download the model — the file may be corrupted during transfer</li>
              <li>Check file integrity if a checksum is available (GGUF files often have SHA256)</li>
              <li>Ensure you have enough disk space for the model file</li>
              <li>Try a different quantization format — some runtimes prefer specific formats</li>
              <li>Use a well-maintained model source (Hugging Face, Ollama library, etc.)</li>
            </ul>
          </div>
        </div>
      </mat-expansion-panel>

      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>API & Connectivity Issues</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <div class="ts-item">
            <h3>Rate limited (429 errors)</h3>
            <p><strong>Symptoms:</strong> API requests fail with 429 Too Many Requests.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Check your plan's rate limits — free tiers are often 10-60 requests/minute</li>
              <li>Implement exponential backoff and retry logic in your client</li>
              <li>Rotate between providers if you have multiple API keys</li>
              <li>Add request queuing to smooth out burst traffic</li>
              <li>Cache frequent or identical requests to reduce API calls</li>
              <li>Consider upgrading to a paid tier if you consistently hit limits</li>
              <li>Check if there's a per-minute vs per-hour limit — some reset independently</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>API timeout / slow responses</h3>
            <p><strong>Symptoms:</strong> API requests take unusually long or time out.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Check the provider status page — there may be an ongoing incident</li>
              <li>Reduce request complexity — shorter prompts, smaller models</li>
              <li>Try a different region/endpoint if the provider offers multiple</li>
              <li>Increase your client timeout threshold (but don't mask real issues)</li>
              <li>For long contexts, consider chunking or summarization before sending</li>
              <li>Switch to a different provider temporarily while checking the root cause</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Authentication errors (401/403)</h3>
            <p><strong>Symptoms:</strong> API requests fail with authentication errors.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Verify your API key is correct and hasn't been rotated/expired</li>
              <li>Check that the key has the necessary permissions for the endpoint you're calling</li>
              <li>Ensure you're using the correct base URL for your region/provider</li>
              <li>Check if the key is scoped to specific models or features</li>
              <li>Rotate the key if you suspect it's been compromised</li>
              <li>Review the provider's auth documentation for any recent changes</li>
            </ul>
          </div>
        </div>
      </mat-expansion-panel>

      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Quality & Output Issues</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <div class="ts-item">
            <h3>Model hallucinates or gives wrong answers</h3>
            <p><strong>Symptoms:</strong> Model generates plausible but factually incorrect information.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Use RAG to ground answers in your actual data</li>
              <li>Ask the model to cite sources or provide step-by-step reasoning</li>
              <li>Provide clear, specific instructions and examples in your prompt</li>
              <li>Use a model known for lower hallucination rates for critical tasks</li>
              <li>Verify important outputs independently — don't trust LLM output blindly</li>
              <li>For factual queries, consider using search-augmented models or APIs</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Model won't follow instructions / format</h3>
            <p><strong>Symptoms:</strong> Model ignores formatting requests or doesn't follow the expected output structure.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Use few-shot examples — show the model exactly what you want</li>
              <li>Be explicit and specific about the format (JSON, markdown, bullet points, etc.)</li>
              <li>Try system prompts that reinforce the instruction</li>
              <li>Lower the temperature if the model is being too creative</li>
              <li>Use structured output modes if the provider supports them</li>
              <li>Break complex tasks into smaller, simpler requests</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Inconsistent outputs for the same prompt</h3>
            <p><strong>Symptoms:</strong> Running the same prompt multiple times gives different results.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Set temperature to 0 for deterministic outputs (but understand this isn't always fully deterministic)</li>
              <li>Use a seed parameter if the provider supports it</li>
              <li>Be aware that some variation is inherent in LLMs — design for robustness</li>
              <li>For critical tasks, run multiple times and use majority voting or other aggregation</li>
              <li>Check if the provider uses non-deterministic sampling even at temperature 0</li>
            </ul>
          </div>
        </div>
      </mat-expansion-panel>

      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>Hardware & Setup Issues</mat-panel-title>
        </mat-expansion-panel-header>
        <div class="faq-body">
          <div class="ts-item">
            <h3>GPU not detected by inference runtime</h3>
            <p><strong>Symptoms:</strong> Runtime reports CPU-only mode despite having a GPU.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Update GPU drivers to the latest stable version</li>
              <li>Check that CUDA (for NVIDIA) or ROCm (for AMD) is properly installed and matches the runtime version</li>
              <li>Verify the GPU is visible to the OS (nvidia-smi, rocm-smi)</li>
              <li>Ensure the runtime was built with GPU support (some Docker images are CPU-only)</li>
              <li>Check for conflicting software that might block GPU access</li>
              <li>Try running a simple GPU test to confirm hardware is working</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Not enough VRAM for the model I want</h3>
            <p><strong>Symptoms:</strong> Model is larger than available VRAM at the desired quantization.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Use a more aggressive quantization (Q2/Q3 instead of Q4/Q5)</li>
              <li>Choose a smaller model variant</li>
              <li>Use CPU offloading — slower but can run models larger than VRAM</li>
              <li>Use a model designed for your hardware constraints (e.g., distilled models)</li>
              <li>Check if the runtime supports paging or other memory management features</li>
              <li>See our <a routerLink="/local-ai/vram-calculator">VRAM Calculator</a> for exact requirements</li>
              <li>Consider a hardware upgrade if this is a frequent limitation</li>
            </ul>
          </div>
          <div class="ts-item">
            <h3>Multi-GPU setup not working</h3>
            <p><strong>Symptoms:</strong> Multiple GPUs are available but the runtime uses only one.</p>
            <p><strong>Fixes:</strong></p>
            <ul>
              <li>Ensure your runtime supports multi-GPU (vLLM, TGI do in certain configurations)</li>
              <li>Check that all GPUs are on the same PCIe bus and properly connected</li>
              <li>Verify NVLink or other GPU interconnects are active if applicable</li>
              <li>Set the correct device IDs or GPU count in your runtime configuration</li>
              <li>For models spanning multiple GPUs, ensure the model fits across the combined VRAM</li>
              <li>Test with a smaller multi-GPU benchmark to confirm the setup works</li>
            </ul>
          </div>
        </div>
      </mat-expansion-panel>
    </mat-accordion>

    <section class="ts-resources">
      <h2>Helpful Tools</h2>
      <div class="ts-tools">
        <a routerLink="/local-ai/vram-calculator" class="ts-tool-card">
          <mat-icon>calculate</mat-icon>
          <div>
            <h3>VRAM Calculator</h3>
            <p>Check if your hardware can run a specific model at a given quantization.</p>
          </div>
        </a>
        <a routerLink="/local-ai/can-i-run-it" class="ts-tool-card">
          <mat-icon>device_hub</mat-icon>
          <div>
            <h3>Can I Run It?</h3>
            <p>Answer a few questions and get a personalized hardware assessment.</p>
          </div>
        </a>
        <a routerLink="/local-ai/cloud-vs-local" class="ts-tool-card">
          <mat-icon>compare</mat-icon>
          <div>
            <h3>Cloud vs Local</h3>
            <p>Compare costs and tradeoffs between cloud APIs and self-hosted inference.</p>
          </div>
        </a>
        <a routerLink="/learn/glossary" [queryParams]="{q: 'quantization'}" class="ts-tool-card">
          <mat-icon>menu_book</mat-icon>
          <div>
            <h3>Quantization Glossary</h3>
            <p>Understand Q4, Q5, Q6, FP8, and other quantization formats.</p>
          </div>
        </a>
      </div>
    </section>

    <section class="ts-still-stuck">
      <h2>Still Stuck?</h2>
      <p>Can't find what you're looking for here?</p>
      <div class="ts-actions">
        <a routerLink="/community/discussions" class="ts-btn">
          <mat-icon>forum</mat-icon> Ask the Community
        </a>
        <a routerLink="/community/help" class="ts-btn">
          <mat-icon>help</mat-icon> Visit Help Center
        </a>
      </div>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .ts-faq { display: flex; flex-direction: column; gap: 8px; margin-bottom: 32px; }
    .faq-body { padding: 4px 0; }
    .faq-body h3 { font-size: 15px; margin: 0 0 4px; }
    .faq-body p { color: var(--ai-text-muted); margin: 0 0 8px; font-size: 14px; }
    .faq-body ul { margin: 0 0 16px; padding-left: 18px; }
    .faq-body li { margin-bottom: 4px; color: var(--ai-text-muted); font-size: 14px; line-height: 1.5; }
    .faq-body a { color: var(--ai-accent); text-decoration: none; }
    .faq-body a:hover { text-decoration: underline; }
    .ts-resources { margin-top: 32px; padding: 20px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); }
    .ts-resources h2 { font-size: 22px; margin: 0 0 16px; }
    .ts-tools { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
    .ts-tool-card { display: flex; gap: 12px; align-items: flex-start; background: var(--ai-surface-elevated);
      border: var(--ai-border); border-radius: var(--ai-radius); padding: 14px; text-decoration: none; color: inherit; transition: border-color 0.15s; }
    .ts-tool-card:hover { border-color: var(--ai-accent); }
    .ts-tool-card mat-icon { font-size: 28px; color: var(--ai-accent); margin-top: 2px; }
    .ts-tool-card h3 { font-size: 14px; margin: 0 0 2px; }
    .ts-tool-card p { color: var(--ai-text-muted); margin: 0; font-size: 13px; line-height: 1.4; }
    .ts-still-stuck { margin-top: 24px; padding: 20px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); text-align: center; }
    .ts-still-stuck h2 { font-size: 20px; margin: 0 0 6px; }
    .ts-still-stuck p { color: var(--ai-text-muted); margin: 0 0 14px; }
    .ts-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
    .ts-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; background: var(--ai-accent-weak);
      border: 1px solid var(--ai-accent); border-radius: var(--ai-radius); color: var(--ai-accent); text-decoration: none;
      font-size: 14px; font-weight: 500; transition: background 0.15s; }
    .ts-btn:hover { background: var(--ai-accent); color: white; }
  `]
})
export class TroubleshootingComponent {}
