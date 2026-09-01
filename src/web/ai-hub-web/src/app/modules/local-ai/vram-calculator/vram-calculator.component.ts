import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ApiClient } from '../../../core/api-client';
import { ApiResponse } from '../../../shared/models/api-response';

@Component({
  selector: 'ai-vram-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>VRAM / RAM Calculator</h2>
    <p class="subtitle">Estimate memory requirements for a model given its parameters and quantization (§16, §17).</p>

    <div class="calc-layout">
      <div class="inputs">
        <h3>Inputs</h3>
        <label>Parameters (billions)
          <input type="number" [(ngModel)]="inputs.parametersB" (ngModelChange)="clearResult()" min="1" max="2000" />
        </label>
        <label>Quantization bits
          <select [(ngModel)]="inputs.quantizationBits" (ngModelChange)="clearResult()">
            <option [value]="4">4-bit (Q4)</option>
            <option [value]="5">5-bit (Q5)</option>
            <option [value]="8">8-bit (Q8)</option>
            <option [value]="16">16-bit (FP16)</option>
          </select>
        </label>
        <label>Context window (tokens)
          <input type="number" [(ngModel)]="inputs.contextWindow" (ngModelChange)="clearResult()" min="1024" max="2000000" step="1024" />
        </label>
        <label>Number of GPUs
          <input type="number" [(ngModel)]="inputs.numGpus" (ngModelChange)="clearResult()" min="1" max="8" />
        </label>
        <label class="checkbox-label">
          <input type="checkbox" [(ngModel)]="inputs.cpuOffload" (ngModelChange)="clearResult()" />
          CPU offload
        </label>
        <button (click)="calculate()" class="calc-btn">Calculate</button>
      </div>

      <div class="results" *ngIf="result()">
        <h3>Results</h3>
        <div class="result-row">
          <span class="label">Weight memory</span>
          <span class="value">{{ result()!.weightMemoryGb }} GB</span>
        </div>
        <div class="result-row">
          <span class="label">KV cache</span>
          <span class="value">{{ result()!.kvCacheGb }} GB</span>
        </div>
        <div class="result-row">
          <span class="label">Runtime overhead</span>
          <span class="value">{{ result()!.runtimeOverheadGb }} GB</span>
        </div>
        <div class="result-row highlight">
          <span class="label">Total VRAM needed</span>
          <span class="value">{{ result()!.totalVramGb }} GB</span>
        </div>
        <div class="result-row">
          <span class="label">RAM needed (if offloading)</span>
          <span class="value">{{ result()!.ramGb }} GB</span>
        </div>
        <p class="note">All figures are estimates — confidence: estimated (§4.2, §16). Always leave a safety margin.</p>
      </div>

      <div class="examples" *ngIf="!result()">
        <h3>Try these</h3>
        <button (click)="loadExample(7, 4, 32768, 1)">Llama 3 7B @ Q4</button>
        <button (click)="loadExample(70, 4, 32768, 2)">Llama 3 70B @ Q4, 2 GPUs</button>
        <button (click)="loadExample(8, 8, 128000, 1)">Mistral 8x7B @ Q8</button>
        <button (click)="loadExample(405, 8, 32768, 4)">DeepSeek V3 405B @ Q8, 4 GPUs</button>
      </div>
    </div>
  `,
  styles: [`
    .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .calc-layout { display: grid; grid-template-columns: 300px 1fr; gap: 24px; align-items: start; }
    .inputs, .results, .examples { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius); padding: 16px; }
    .inputs h3, .results h3, .examples h3 { margin-top: 0; font-size: 16px; }
    label { display: block; margin-bottom: 12px; font-size: 13px; }
    label span { font-weight: 600; display: block; margin-bottom: 4px; }
    input[type="number"], select { width: 100%; padding: 6px 8px; border-radius: var(--ai-radius-sm); border: var(--ai-border); box-sizing: border-box; }
    .checkbox-label { display: flex; align-items: center; gap: 8px; font-weight: normal; }
    .calc-btn { width: 100%; padding: 10px; border-radius: var(--ai-radius-sm); background: var(--ai-accent); color: var(--ai-accent-fg); border: none; cursor: pointer; font-weight: 600; }
    .calc-btn:hover { opacity: 0.9; }
    .result-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: var(--ai-border); font-size: 14px; }
    .result-row.highlight { font-weight: 700; color: var(--ai-accent); border-top: 2px solid var(--ai-accent); }
    .result-row .label { color: var(--ai-text-muted); }
    .result-row .value { font-weight: 600; }
    .note { font-size: 12px; color: var(--ai-text-faint); margin-top: 12px; line-height: 1.4; }
    .examples button { display: block; width: 100%; padding: 6px; margin-bottom: 6px; border-radius: var(--ai-radius-sm); border: var(--ai-border); background: var(--ai-bg); cursor: pointer; text-align: left; font-size: 13px; }
    .examples button:hover { border-color: var(--ai-accent); color: var(--ai-accent); }
    @media (max-width: 700px) { .calc-layout { grid-template-columns: 1fr; } }
  `]
})
export class VramCalculatorComponent {
  private api = inject(ApiClient);
  private http = inject(HttpClient);

  inputs = { parametersB: 7, quantizationBits: 4, contextWindow: 32768, numGpus: 1, cpuOffload: false };
  result = signal<any>(null);

  calculate() {
    this.http.get<ApiResponse<any>>(`/api/calculators/vram?parametersB=${this.inputs.parametersB}&quantizationBits=${this.inputs.quantizationBits}&contextWindow=${this.inputs.contextWindow}&numGpus=${this.inputs.numGpus}&cpuOffload=${this.inputs.cpuOffload}`).subscribe({
      next: res => { if (res.data) this.result.set(res.data); }
    });
  }

  clearResult() { this.result.set(null); }

  loadExample(params: number, bits: number, ctx: number, gpus: number) {
    this.inputs = { parametersB: params, quantizationBits: bits, contextWindow: ctx, numGpus: gpus, cpuOffload: false };
    this.result.set(null);
    setTimeout(() => this.calculate(), 50);
  }
}