import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

interface GpuSpec {
  id: string;
  name: string;
  vram: number;            // GB
  memoryBandwidth: number; // GB/s
  fp16Tflops: number;
  int8Tflops: number;
  tdp: number;             // watts
  multiGpuLink: string | null; // e.g. "NVLink", "Infinity Fabric", null
  priceUsd: number;
  released: string;
}

interface ModelConfig {
  paramsB: number;        // billions
  arch: 'dense' | 'moe';
  moeExperts?: number;    // only for moe
  activationDensity?: number; // 0..1, for MoE active params
}

// ---- Multi-GPU memory model (Phase 3 §18) ----
// In a multi-GPU setup with tensor parallelism, the model weights are split
// across GPUs. Each GPU holds ~1/N of the model. However, KV cache can't be
// naively split — it depends on the model parallelism strategy.
//
// Realistic model:
//   - Tensor parallelism (Megatron): weights split, KV cache per GPU covers
//     its share of the attention heads. Effective KV cache per GPU = total_kv / N.
//   - Fully sharded (FSDP/DeepSpeed): weights + gradients sharded; KV still
//     largely per-GPU. Effective VRAM per GPU = model_weight/N + kv_per_gpu + overhead.
//
// Our calculator uses the simpler tensor-parallelism model for VRAM estimation.

function estimateMultiGpuWeightMemory(model: ModelConfig, numGpus: number): number {
  // Model weights in GB (assume FP16 = 2 bytes per param, unless quantized)
  const bytesPerParam = 2; // FP16
  const rawWeightGb = (model.paramsB * 1e9 * bytesPerParam) / 1e9;
  return rawWeightGb / numGpus;
}

function estimateMultiGpuKvCache(totalKvGb: number, numGpus: number): number {
  // With tensor parallelism, each GPU handles 1/N heads, so KV cache
  // per GPU ≈ total_kv / N. Slightly optimistic but reasonable for estimation.
  return totalKvGb / numGpus;
}

// ---- Main calculator component ----
@Component({
  selector: 'ai-vram-calculator',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatSlideToggleModule, MatButtonModule, MatCardModule,
    MatIconModule
  ],
  template: `
    <div class="calc-wrap">
      <header class="calc-head">
        <h1>VRAM / RAM Calculator</h1>
        <p class="sub">Estimate how much VRAM and system RAM a model needs — including multi-GPU strategies.</p>
        <div class="mode-toggle">
          <button [class.active]="mode() === 'beginner'" (click)="mode.set('beginner')">Beginner</button>
          <button [class.active]="mode() === 'advanced'" (click)="mode.set('advanced')">Advanced</button>
        </div>
      </header>

      <div class="calc-grid">
        <mat-card class="input-card">
          <mat-card-header>
            <mat-card-title>Model</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-form-field appearance="outline">
              <mat-label>Parameters (billions)</mat-label>
              <input matInput type="number" [(ngModel)]="paramsB" step="0.1" min="0.1" max="1000">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Architecture</mat-label>
              <mat-select [(ngModel)]="arch">
                <mat-option value="dense">Dense (standard)</mat-option>
                <mat-option value="moe">MoE (Mixture of Experts)</mat-option>
              </mat-select>
            </mat-form-field>

            @if (arch === 'moe') {
              <mat-form-field appearance="outline">
                <mat-label>Experts (total)</mat-label>
                <input matInput type="number" [(ngModel)]="moeExperts" step="1" min="2">
                <mat-hint>e.g. 8, 16, 32 …</mat-hint>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Active params per token (% of total)</mat-label>
                <mat-select [(ngModel)]="moeActivePct">
                  <mat-option [value]="0.05">5% (very sparse)</mat-option>
                  <mat-option [value]="0.1">10% (typical)</mat-option>
                  <mat-option [value]="0.15">15%</mat-option>
                  <mat-option [value]="0.2">20%</mat-option>
                </mat-select>
              </mat-form-field>
            }

            <mat-form-field appearance="outline">
              <mat-label>Quantization</mat-label>
              <mat-select [(ngModel)]="quantization">
                <mat-option value="fp16">FP16 (2 bytes/param)</mat-option>
                <mat-option value="bf16">BF16 (2 bytes/param)</mat-option>
                <mat-option value="int8">INT8 (1 byte/param)</mat-option>
                <mat-option value="int4">INT4 (0.5 bytes/param)</mat-option>
                <mat-option value="q4_k_m">Q4_K_M (~0.5 bytes/param, ~98% quality)</mat-option>
                <mat-option value="q5_k_m">Q5_K_M (~0.625 bytes/param, ~99.5%)</mat-option>
                <mat-option value="q6_k">Q6_K (~0.75 bytes/param, ~99.7%)</mat-option>
              </mat-select>
            </mat-form-field>
          </mat-card-content>
        </mat-card>

        <mat-card class="input-card">
          <mat-card-header>
            <mat-card-title>Inference Context</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-form-field appearance="outline">
              <mat-label>Context length (tokens)</mat-label>
              <input matInput type="number" [(ngModel)]="contextLen" step="100" min="1" placeholder="e.g. 4096">
              <mat-hint>Total prompt + generation tokens</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Batch size</mat-label>
              <input matInput type="number" [(ngModel)]="batchSize" step="1" min="1" value="1">
              <mat-hint>Concurrent requests per GPU</mat-hint>
            </mat-form-field>

            @if (mode() === 'advanced') {
              <mat-form-field appearance="outline">
                <mat-label>KV cache precision</mat-label>
                <mat-select [(ngModel)]="kvPrecision">
                  <mat-option value="fp16">FP16 (2 bytes)</mat-option>
                  <mat-option value="fp8">FP8 (1 byte) — newer GPUs</mat-option>
                  <mat-option value="int8">INT8 (1 byte)</mat-option>
                </mat-select>
              </mat-form-field>
            }
          </mat-card-content>
        </mat-card>

        <mat-card class="input-card">
          <mat-card-header>
            <mat-card-title>Hardware</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-form-field appearance="outline">
              <mat-label>Number of GPUs</mat-label>
              <input matInput type="number" [(ngModel)]="numGpus" step="1" min="1" max="8">
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>GPU VRAM per card (GB)</mat-label>
              <input matInput type="number" [(ngModel)]="gpuVram" step="0.5" min="1" placeholder="e.g. 24 for RTX 3090">
              <mat-hint>Per-GPU VRAM. Multi-GPU: total = N × this.</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Multi-GPU interconnect</mat-label>
              <mat-select [(ngModel)]="interconnect">
                <mat-option value="none">None (PCIe only)</mat-option>
                <mat-option value="nvlink">NVLink</mat-option>
                <mat-option value="infinity">Infinity Fabric (AMD)</mat-option>
                <mat-option value="interleaved">Interleaved memory (multi-GPU)</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-slide-toggle [(ngModel)]="cpuOffload" color="primary">
              Enable CPU RAM offload for layers that don't fit in VRAM
            </mat-slide-toggle>
            <mat-hint *ngIf="cpuOffload">Layers offloaded to system RAM — slower but makes infeasible GPU setups runnable.</mat-hint>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Results -->
      <div class="results">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Estimation Results</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="result-grid">
              <div class="result-item">
                <label>Model weights (total, all GPUs)</label>
                <span class="val">{{ totalWeightGb().toFixed(1) }} GB</span>
                <span class="note">{{ bytesPerParamLabel() }} per parameter</span>
              </div>
              <div class="result-item">
                <label>KV cache per GPU</label>
                <span class="val">{{ kvPerGpuGb().toFixed(1) }} GB</span>
                <span class="note">{{ contextLen }} context × {{ batchSize }} batch × {{ kvBytesPerToken() }} B/token</span>
              </div>
              <div class="result-item">
                <label>Compute / activation buffer per GPU</label>
                <span class="val">{{ computeBufferGb().toFixed(1) }} GB</span>
                <span class="note">Attention + temporary tensors</span>
              </div>
              <div class="result-item highlight">
                <label>Total VRAM required per GPU</label>
                <span class="val">{{ totalVramPerGpuGb().toFixed(1) }} GB</span>
                <span class="note">weights + KV + compute + runtime overhead</span>
              </div>
              <div class="result-item">
                <label>Total VRAM across all GPUs</label>
                <span class="val">{{ totalVramAllGpusGb().toFixed(1) }} GB</span>
              </div>
              <div class="result-item">
                <label>System RAM needed (CPU)</label>
                <span class="val">{{ systemRamGb().toFixed(1) }} GB</span>
                <span class="note">{{ cpuOffload ? 'includes offloaded layers' : 'primarily for non-GPU inference / prefill' }}</span>
              </div>
            </div>

            <div class="verdict" [class.can-run]="canRun()" [class.cannot-run]="!canRun()">
              <div class="verdict-icon">
                @if (canRun()) {
                  <mat-icon>check_circle</mat-icon>
                } @else {
                  <mat-icon>cancel</mat-icon>
                }
              </div>
              <div class="verdict-text">
                <strong>{{ canRun() ? 'CAN RUN' : 'CANNOT RUN' }}</strong>
                <span class="sub-verdict">on this hardware configuration</span>
              </div>
            </div>

            @if (!canRun()) {
              <div class="fix-hints">
                <h3>Why it doesn't fit &amp; what to try</h3>
                @if (overVramByGb() > 0) {
                  <p class="hint">You're short by <strong>{{ overVramByGb().toFixed(1) }} GB</strong> VRAM per GPU. Try:</p>
                  <ul>
                    <li>Reduce context length to {{ suggestedContextLen() }} tokens → saves ~{{ savedVramGb().toFixed(1) }} GB KV cache per GPU</li>
                    <li>Use a more aggressive quantization (e.g. Q4_K_M instead of {{ quantization }})</li>
                    <li>Use more GPUs with tensor parallelism (weight + KV split)</li>
                    <li>Enable CPU offload (slower, but can make it work)</li>
                    <li>Switch to INT8 or FP8 KV cache precision (advanced mode)</li>
                  </ul>
                }
                @if (cpuOffload && overVramByGb() > 0) {
                  <p class="hint">With CPU offload enabled, the model may run but will be slower — layers that don't fit in VRAM are swapped to system RAM.</p>
                }
              </div>
            }

            @if (canRun()) {
              <div class="fit-details">
                <h3>Fit details</h3>
                <p>Your GPU(s) have <strong>{{ totalVramAllGpusGb().toFixed(1) }} GB</strong> total VRAM and the model needs <strong>{{ totalVramAllGpusGb().toFixed(1) }} GB</strong> — you have {{ spareVramGb().toFixed(1) }} GB headroom.</p>
                @if (numGpus > 1) {
                  <p>Multi-GPU strategy: {{ interconnectLabel() }}. Weights split across {{ numGpus }} GPUs, KV cache distributed.</p>
                }
                <p class="confidence"><strong>Confidence: {{ confidenceLabel() }}</strong> — These are estimates based on typical model architectures. Actual VRAM usage varies with implementation, framework overhead, and specific model quirks.</p>
              </div>
            }
          </mat-card-content>
        </mat-card>
      </div>

      <p class="disclaimer">Estimates are rough. Actual VRAM usage depends on the specific implementation (LLaMA.cpp, vLLM, Ollama, TensorRT, etc.), framework overhead, and model architecture details beyond parameter count. Use as a starting point, not a guarantee.</p>
    </div>
  `,
  styles: [`
    .calc-wrap { max-width: 1100px; margin: 0 auto; padding: 24px; }
    .calc-head { margin-bottom: 24px; }
    .calc-head h1 { font-size: 28px; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .mode-toggle { margin-top: 12px; display: flex; gap: 8px; }
    .mode-toggle button {
      padding: 6px 16px; border: 1px solid var(--ai-border); background: var(--ai-surface);
      color: var(--ai-text); border-radius: 6px; cursor: pointer; font-size: 14px;
    }
    .mode-toggle button.active { background: var(--ai-accent); color: white; border-color: var(--ai-accent); }
    .calc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .input-card { width: 100%; }
    mat-card { border: 1px solid var(--ai-border); }
    mat-card-header { padding: 8px 16px; border-bottom: 1px solid var(--ai-border); }
    mat-card-title { font-size: 16px; font-weight: 600; }
    mat-card-content { padding: 16px; }
    mat-form-field { width: 100%; margin-bottom: 8px; }
    .results { margin-bottom: 24px; }
    .result-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; padding: 8px 0; }
    .result-item {
      background: var(--ai-surface); border: 1px solid var(--ai-border); border-radius: 8px; padding: 12px;
    }
    .result-item.highlight {
      background: var(--ai-accent-weak); border-color: var(--ai-accent);
    }
    .result-item label { display: block; font-size: 12px; color: var(--ai-text-muted); margin-bottom: 4px; }
    .result-item .val { font-size: 22px; font-weight: 700; color: var(--ai-text); }
    .result-item .note { display: block; font-size: 11px; color: var(--ai-text-faint); margin-top: 2px; }
    .verdict {
      display: flex; align-items: center; gap: 12px; padding: 16px; margin-top: 16px;
      border-radius: 8px; border: 2px solid; justify-content: center;
    }
    .verdict.can-run { background: #e6f7e6; border-color: #2e7d32; color: #1a5e1a; }
    .verdict.cannot-run { background: #fce4ec; border-color: #c62828; color: #8b0000; }
    .verdict-icon mat-icon { font-size: 36px; }
    .verdict-text strong { font-size: 18px; }
    .verdict-text .sub-verdict { display: block; font-size: 13px; opacity: 0.8; }
    .fix-hints { margin-top: 16px; padding: 16px; background: var(--ai-surface); border: 1px solid var(--ai-border); border-radius: 8px; }
    .fix-hints h3 { font-size: 16px; margin: 0 0 8px; }
    .fix-hints .hint { color: var(--ai-text-muted); margin: 0 0 8px; font-size: 14px; }
    .fix-hints ul { margin: 0 0 16px; padding-left: 20px; font-size: 14px; color: var(--ai-text-muted); }
    .fix-hints li { margin-bottom: 4px; }
    .fit-details { margin-top: 16px; padding: 16px; background: var(--ai-surface); border: 1px solid var(--ai-border); border-radius: 8px; }
    .fit-details h3 { font-size: 16px; margin: 0 0 8px; }
    .fit-details p { color: var(--ai-text-muted); font-size: 14px; margin: 0 0 8px; }
    .fit-details .confidence { color: var(--ai-text-muted); font-size: 13px; font-style: italic; }
    .disclaimer {
      text-align: center; color: var(--ai-text-faint); font-size: 12px; padding: 12px;
      border-top: 1px solid var(--ai-border); margin-top: 16px;
    }
  `]
})
export class VramCalculatorComponent {
  // Model params
  paramsB = 7;
  arch: 'dense' | 'moe' = 'dense';
  moeExperts = 8;
  moeActivePct = 0.1;

  // Quantization
  quantization: 'fp16' | 'bf16' | 'int8' | 'int4' | 'q4_k_m' | 'q5_k_m' | 'q6_k' = 'q4_k_m';

  // Context
  contextLen = 4096;
  batchSize = 1;
  kvPrecision: 'fp16' | 'fp8' | 'int8' = 'fp16';

  // Hardware
  numGpus = 1;
  gpuVram = 24;
  interconnect: 'none' | 'nvlink' | 'infinity' | 'interleaved' = 'none';
  cpuOffload = false;

  mode = signal<'beginner' | 'advanced'>('beginner');

  // ---- Derived computations ----
  bytesPerParam = computed(() => {
    switch (this.quantization) {
      case 'fp16': case 'bf16': return 2;
      case 'int8': return 1;
      case 'int4': return 0.5;
      case 'q4_k_m': return 0.5;
      case 'q5_k_m': return 0.625;
      case 'q6_k': return 0.75;
      default: return 2;
    }
  });

  bytesPerParamLabel = computed(() => {
    switch (this.quantization) {
      case 'fp16': case 'bf16': return '2 bytes (FP16/BF16)';
      case 'int8': return '1 byte (INT8)';
      case 'int4': return '0.5 bytes (INT4)';
      case 'q4_k_m': return '0.5 bytes (Q4_K_M)';
      case 'q5_k_m': return '0.625 bytes (Q5_K_M)';
      case 'q6_k': return '0.75 bytes (Q6_K)';
      default: return '';
    }
  });

  effectiveParamsB = computed(() => {
    if (this.arch === 'moe' && this.moeExperts) {
      // MoE: total params include all experts, but we store all of them.
      // Inference uses only active params per token, but KV cache stores
      // keys/values for ALL expert pathways (or at least the computed ones).
      // For VRAM estimation, use total params for weight storage,
      // active params for compute.
      return this.paramsB * (1 + (this.moeExperts - 1) * this.moeActivePct);
      // This is a rough model: base params + active expert params
    }
    return this.paramsB;
  });

  totalWeightGb = computed(() => {
    return this.effectiveParamsB() * 1e9 * this.bytesPerParam() / 1e9;
  });

  kvBytesPerToken = computed(() => {
    switch (this.kvPrecision) {
      case 'fp16': return 2 * 2; // key + value = 2 tensors, each FP16 = 2 bytes → 4 bytes per token per layer
      case 'fp8': return 2;     // 2 tensors, each FP8 = 1 byte → 2 bytes
      case 'int8': return 2;    // 2 tensors, each INT8 = 1 byte → 2 bytes
      default: return 4;
    }
  });

  // KV cache: typically 2 tensors (key, value) per layer, stored per token.
  // Assume 128 layers (typical for 7B-70B models), hidden size ~4096 for 7B.
  // More precisely: kv_cache_size = 2 * n_layers * n_heads * head_dim * context * batch.
  // For estimation, approximate: bytes_per_token_kv * context * batch * num_layers * hidden_size_factor.
  kvPerGpuGb = computed(() => {
    const numLayers = this.estimateNumLayers(this.effectiveParamsB());
    const hiddenSize = this.estimateHiddenSize(this.effectiveParamsB());
    const numHeads = Math.floor(hiddenSize / 64); // typical head dim = 64
    const headDim = 64;
    // KV cache bytes = 2 (key+value) * num_layers * num_heads * head_dim * context_len * batch * bytes_per_kv_element
    const totalKvBytes = 2 * numLayers * numHeads * headDim * this.contextLen * this.batchSize * (this.kvBytesPerToken() / 4);
    const totalKvGb = totalKvBytes / 1e9;
    if (this.numGpus === 1) return totalKvGb;
    return totalKvGb / this.numGpus; // tensor parallelism splits KV across GPUs
  });

  computeBufferGb = computed(() => {
    // Activation / temporary compute buffers: ~1-2 GB for most models,
    // scales with batch size and model size.
    const base = 1.5; // GB
    const scale = Math.log10(this.effectiveParamsB() + 1) * 0.3;
    return base + scale * this.batchSize;
  });

  runtimeOverheadGb = computed(() => {
    // Framework overhead: llama.cpp ~0.2-0.5 GB, vLLM ~1-2 GB, Ollama ~0.5 GB.
    // Use 0.5 GB as a baseline estimate.
    return 0.5 + this.batchSize * 0.2;
  });

  totalVramPerGpuGb = computed(() => {
    const weightPerGpu = this.totalWeightGb() / this.numGpus;
    const kvPerGpu = this.kvPerGpuGb();
    const compute = this.computeBufferGb();
    const runtime = this.runtimeOverheadGb();
    return weightPerGpu + kvPerGpu + compute + runtime;
  });

  totalVramAllGpusGb = computed(() => {
    return this.totalVramPerGpuGb() * this.numGpus;
  });

  systemRamGb = computed(() => {
    // System RAM: for CPU inference, needs model weights in RAM + KV cache + overhead.
    // For GPU inference with CPU offload, additional RAM for offloaded layers.
    let ram = 4; // baseline OS + framework
    if (this.cpuOffload) {
      // Offloaded layers: assume 20% of weights go to CPU
      ram += this.totalWeightGb() * 0.2;
      ram += this.kvPerGpuGb() * 0.5; // partial KV may be in CPU
    } else {
      // Non-offload: still need some RAM for prefill if not using GPU for everything
      ram += this.kvPerGpuGb() * 0.1;
    }
    return ram;
  });

  canRun = computed(() => {
    const perGpuNeeded = this.totalVramPerGpuGb();
    return perGpuNeeded <= this.gpuVram && this.numGpus >= 1;
  });

  overVramByGb = computed(() => {
    const perGpuNeeded = this.totalVramPerGpuGb();
    return Math.max(0, perGpuNeeded - this.gpuVram);
  });

  spareVramGb = computed((): number => {
    return Math.max(0, this.gpuVram - this.totalVramPerGpuGb());
  });

  savedVramGb = computed(() => {
    // How much KV cache we'd save by reducing context to suggested length
    const currentKv = this.kvPerGpuGb();
    const suggestedKv = this.estimateKvForContext(this.suggestedContextLen());
    return currentKv - suggestedKv;
  });

  suggestedContextLen = computed(() => {
    // Suggest context that makes model fit, if possible
    const maxContextForFit = Math.floor(
      (this.gpuVram - this.totalWeightGb() / this.numGpus - this.computeBufferGb() - this.runtimeOverheadGb()) /
      (this.kvBytesPerToken() * this.estimateNumLayers(this.effectiveParamsB()) * this.estimateHiddenSize(this.effectiveParamsB()) / 1e9 * 2 * Math.floor(this.estimateHiddenSize(this.effectiveParamsB()) / 64) * 64 / 1e9)
    );
    // Simplify: just scale down proportionally
    const currentKvTotal = this.kvPerGpuGb() * this.numGpus;
    const vramHeadroom = this.gpuVram * this.numGpus - this.totalWeightGb() - this.computeBufferGb() * this.numGpus - this.runtimeOverheadGb() * this.numGpus;
    if (vramHeadroom <= 0) return this.contextLen;
    const maxKv = vramHeadroom;
    const ratio = maxKv / Math.max(currentKvTotal, 1);
    return Math.floor(this.contextLen * Math.min(ratio, 1));
  });

  confidenceLabel = computed(() => {
    if (this.numGpus === 1 && this.gpuVram >= this.totalVramPerGpuGb() * 1.2) return 'High — ample headroom';
    if (this.numGpus === 1 && this.gpuVram >= this.totalVramPerGpuGb()) return 'Medium — fits but tight';
    if (this.numGpus > 1) return 'Medium — multi-GPU estimates are approximate';
    return 'Low — very tight fit, actual usage may vary';
  });

  interconnectLabel = computed(() => {
    switch (this.interconnect) {
      case 'nvlink': return 'NVLink — high-bandwidth GPU-GPU communication, good for tensor parallelism';
      case 'infinity': return 'Infinity Fabric — AMD\'s GPU interconnect, supports sharing';
      case 'interleaved': return 'Interleaved memory — GPUs see combined memory pool (simplifies allocation)';
      default: return 'None (PCIe only) — tensor parallelism possible but communication is slow';
    }
  });

  // ---- Helper functions ----
  estimateNumLayers(paramsB: number): number {
    // Rough: larger models have more layers. 7B ~ 32, 70B ~ 80, 405B ~ 120.
    return Math.floor(20 + 10 * Math.log10(paramsB + 1));
  }

  private estimateHiddenSize(paramsB: number): number {
    // Rough: hidden size scales with sqrt of params roughly.
    if (paramsB <= 1) return 1024;
    if (paramsB <= 7) return 4096;
    if (paramsB <= 70) return 8192;
    if (paramsB <= 400) return 12288;
    return 16384;
  }

  private estimateKvForContext(contextLen: number): number {
    const numLayers = this.estimateNumLayers(this.effectiveParamsB());
    const hiddenSize = this.estimateHiddenSize(this.effectiveParamsB());
    const numHeads = Math.floor(hiddenSize / 64);
    const headDim = 64;
    const bytesPerElement = this.kvBytesPerToken() / 4;
    const totalKvBytes = 2 * numLayers * numHeads * headDim * contextLen * this.batchSize * bytesPerElement;
    return totalKvBytes / 1e9;
  }
}
