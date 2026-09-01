import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ApiClient } from '../../../core/api-client';
import { ApiResponse } from '../../../shared/models/api-response';

@Component({
  selector: 'ai-can-i-run-it',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Can I Run It?</h2>
    <p class="subtitle">Check if your hardware can run a model — the signature feature of Local AI (§16).</p>

    <div class="calc-layout">
      <div class="inputs">
        <h3>Your Hardware</h3>
        <label>GPU / Device
          <input [(ngModel)]="input.gpuName" placeholder="e.g. RTX 4090" />
        </label>
        <label>VRAM (GB)
          <input type="number" [(ngModel)]="input.vramGb" min="1" max="512" />
        </label>
        <label>GPUs
          <input type="number" [(ngModel)]="input.numGpus" min="1" max="8" />
        </label>

        <h3>Model</h3>
        <label>Model parameters (billions)
          <input type="number" [(ngModel)]="input.modelParamsB" min="1" max="2000" />
        </label>
        <label>Quantization
          <select [(ngModel)]="input.quantizationBits">
            <option [value]="4">4-bit (Q4)</option>
            <option [value]="5">5-bit (Q5)</option>
            <option [value]="8">8-bit (Q8)</option>
            <option [value]="16">16-bit (FP16)</option>
          </select>
        </label>
        <label>Context window (tokens)
          <input type="number" [(ngModel)]="input.contextWindow" min="1024" max="2000000" step="1024" />
        </label>

        <button (click)="check()" class="calc-btn">Check If It Runs</button>
      </div>

      <div class="result-panel" *ngIf="result()">
        <div class="big-result" [class.can-run]="result()!.canRun" [class.no]="!result()!.canRun">
          <span class="label">{{ result()!.label }}</span>
        </div>

        <div class="result-row">
          <span class="label">Required VRAM</span>
          <span class="value">{{ result()!.requiredVramGb }} GB</span>
        </div>
        <div class="result-row">
          <span class="label">Available VRAM ({{ input.numGpus }}x{{ input.vramGb }}GB)</span>
          <span class="value">{{ result()!.totalAvailableVramGb }} GB</span>
        </div>
        <div class="result-row">
          <span class="label">Safety margin</span>
          <span class="value">{{ result()!.safetyMarginPercent }}%</span>
        </div>

        <p class="note" *ngIf="!result()!.canRun">This setup does not have enough VRAM. Try a smaller quantization, fewer parameters, or a GPU with more memory.</p>
        <p class="note" *ngIf="result()!.canRun && result()!.safetyMarginPercent < 20">This fit is tight. Consider reducing context length or quantization for smoother inference.</p>
        <p class="note" *ngIf="result()!.canRun && result()!.safetyMarginPercent >= 20">This setup has a comfortable margin. All figures are estimates — confidence: estimated (§4.2, §16).</p>
      </div>
    </div>

    <div class="examples">
      <h3>Quick examples</h3>
      <button (click)="quickExample('RTX 4090', 24, 7, 4, 32768, 1)">RTX 4090 → Llama 3 7B @ Q4</button>
      <button (click)="quickExample('RTX 4060 Ti', 16, 70, 4, 32768, 1)">RTX 4060 Ti → Llama 3 70B @ Q4</button>
      <button (click)="quickExample('RTX 3060', 12, 8, 8, 128000, 1)">RTX 3060 → Mistral 8x7B @ Q8</button>
      <button (click)="quickExample('M4 Max', 128, 70, 4, 32768, 1)">M4 Max → Llama 3 70B @ Q4</button>
    </div>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .calc-layout { display: grid; grid-template-columns: 300px 1fr; gap: 24px; align-items: start; }
    .inputs { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius); padding: 16px; }
    .inputs h3 { margin-top: 0; font-size: 16px; margin-bottom: 12px; }
    .inputs label { display: block; margin-bottom: 12px; font-size: 13px; }
    .inputs label span { font-weight: 600; display: block; margin-bottom: 4px; }
    .inputs input, .inputs select { width: 100%; padding: 6px 8px; border-radius: var(--ai-radius-sm); border: var(--ai-border); box-sizing: border-box; }
    .calc-btn { width: 100%; padding: 10px; border-radius: var(--ai-radius-sm); background: var(--ai-accent); color: var(--ai-accent-fg); border: none; cursor: pointer; font-weight: 600; margin-top: 8px; }
    .calc-btn:hover { opacity: 0.9; }
    .result-panel { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius); padding: 16px; }
    .big-result { text-align: center; padding: 20px; border-radius: var(--ai-radius); margin-bottom: 16px; font-size: 24px; font-weight: 700; }
    .big-result.can-run { background: #d4edda; color: #155724; }
    .big-result.no { background: #f8d7da; color: #721c24; }
    .result-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: var(--ai-border); font-size: 14px; }
    .result-row .label { color: var(--ai-text-muted); }
    .result-row .value { font-weight: 600; }
    .note { font-size: 12px; color: var(--ai-text-faint); margin-top: 12px; line-height: 1.4; }
    .examples { margin-top: 24px; }
    .examples h3 { margin-bottom: 8px; }
    .examples button { display: block; width: 100%; padding: 6px; margin-bottom: 6px; border-radius: var(--ai-radius-sm); border: var(--ai-border); background: var(--ai-bg); cursor: pointer; text-align: left; font-size: 13px; }
    .examples button:hover { border-color: var(--ai-accent); color: var(--ai-accent); }
    @media (max-width: 700px) { .calc-layout { grid-template-columns: 1fr; } }
  `]
})
export class CanIRunItComponent {
  private api = inject(ApiClient);
  private http = inject(HttpClient);

  input = { gpuName: '', vramGb: 24, modelParamsB: 7, quantizationBits: 4, contextWindow: 32768, numGpus: 1 };
  result = signal<any>(null);

  check() {
    const { vramGb, modelParamsB, quantizationBits, contextWindow, numGpus } = this.input;
    this.http.get<ApiResponse<any>>(`/api/calculators/can-run?availableVramGb=${vramGb}&requiredVramGb=${modelParamsB * quantizationBits / 8 * 1.1 + 2}&numGpus=${numGpus}`).subscribe({
      next: res => { if (res.data) this.result.set(res.data); }
    });
  }

  quickExample(gpu: string, vram: number, params: number, bits: number, ctx: number, gpus: number) {
    this.input = { gpuName: gpu, vramGb: vram, modelParamsB: params, quantizationBits: bits, contextWindow: ctx, numGpus: gpus };
    this.result.set(null);
    setTimeout(() => this.check(), 50);
  }
}