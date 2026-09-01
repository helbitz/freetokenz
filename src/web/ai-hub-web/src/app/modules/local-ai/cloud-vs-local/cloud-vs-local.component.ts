import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'ai-cloud-vs-local',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Cloud vs Local</h2>
    <p class="subtitle">Compare cost, privacy, and speed of cloud AI vs running models locally (section 24).</p>

    <div class="calc-layout">
      <div class="inputs">
        <h3>Your Situation</h3>
        <label>Monthly usage (hours)
          <input type="number" [(ngModel)]="usage.hours" min="1" max="8760" />
        </label>
        <label>Model size (parameters, billions)
          <input type="number" [(ngModel)]="usage.paramsB" min="1" max="405" />
        </label>
        <label>Privacy requirement
          <select [(ngModel)]="usage.privacy">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>Desired speed
          <select [(ngModel)]="usage.speed">
            <option value="low">Slow is fine</option>
            <option value="medium">Normal</option>
            <option value="high">Fast</option>
          </select>
        </label>
        <label>Budget per month ($)
          <input type="number" [(ngModel)]="usage.budget" min="0" max="10000" step="10" />
        </label>
        <button (click)="compare()" class="calc-btn">Compare</button>
      </div>

      <div class="result-panel" *ngIf="comparison()">
        <div class="comparison-grid">
          <div class="col-local">
            <h3>Local</h3>
            <div class="result-row"><span class="label">Monthly cost</span><span class="value">~{{ comparison().localCost }}/mo</span></div>
            <div class="result-row"><span class="label">Privacy</span><span class="value">{{ comparison().localPrivacy }}</span></div>
            <div class="result-row"><span class="label">Speed</span><span class="value">{{ comparison().localSpeed }}</span></div>
            <div class="result-row"><span class="label">Setup</span><span class="value">Medium-High</span></div>
          </div>
          <div class="col-cloud">
            <h3>Cloud</h3>
            <div class="result-row"><span class="label">Monthly cost</span><span class="value">$ {{ comparison().cloudCost }}/mo</span></div>
            <div class="result-row"><span class="label">Privacy</span><span class="value">{{ comparison().cloudPrivacy }}</span></div>
            <div class="result-row"><span class="label">Speed</span><span class="value">{{ comparison().cloudSpeed }}</span></div>
            <div class="result-row"><span class="label">Setup</span><span class="value">Low</span></div>
          </div>
        </div>
        <div class="recommendation" [class.local]="comparison().recommendation === 'local'" [class.cloud]="comparison().recommendation === 'cloud'">
          <h3>Recommendation</h3>
          <p>{{ comparison().recommendationText }}</p>
        </div>
      </div>
    </div>
    <div class="examples" *ngIf="!comparison()">
      <h3>Try these</h3>
      <button (click)="quickExample(20, 7, 'medium', 'medium', 50)">20h/mo, 7B, medium</button>
      <button (click)="quickExample(200, 70, 'high', 'high', 200)">Heavy use, 70B, high privacy</button>
    </div>
  `,
  styles: [
    `.subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
    .calc-layout { display: grid; grid-template-columns: 300px 1fr; gap: 24px; align-items: start; }
    .inputs { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius); padding: 16px; }
    .inputs h3 { margin-top: 0; font-size: 16px; margin-bottom: 12px; }
    .inputs label { display: block; margin-bottom: 12px; font-size: 13px; }
    .inputs label span { font-weight: 600; display: block; margin-bottom: 4px; }
    .inputs input, .inputs select { width: 100%; padding: 6px 8px; border-radius: var(--ai-radius-sm); border: var(--ai-border); box-sizing: border-box; }
    .calc-btn { width: 100%; padding: 10px; border-radius: var(--ai-radius-sm); background: var(--ai-accent); color: var(--ai-accent-fg); border: none; cursor: pointer; font-weight: 600; margin-top: 8px; }
    .calc-btn:hover { opacity: 0.9; }
    .result-panel { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius); padding: 16px; }
    .comparison-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
    .col-local, .col-cloud { padding: 12px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .col-local { background: #e8f5e9; }
    .col-cloud { background: #e3f2fd; }
    .col-local h3, .col-cloud h3 { margin-top: 0; }
    .result-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; border-bottom: 1px solid var(--ai-border); }
    .result-row .label { color: var(--ai-text-muted); }
    .result-row .value { font-weight: 600; }
    .recommendation { padding: 12px; border-radius: var(--ai-radius); }
    .recommendation.local { background: #d4edda; border: 1px solid #c3e6cb; }
    .recommendation.cloud { background: #d1ecf1; border: 1px solid #bee5eb; }
    .recommendation h3 { margin-top: 0; }
    .examples { margin-top: 24px; }
    .examples h3 { margin-bottom: 8px; }
    .examples button { display: block; width: 100%; padding: 6px; margin-bottom: 6px; border-radius: var(--ai-radius-sm); border: var(--ai-border); background: var(--ai-bg); cursor: pointer; text-align: left; font-size: 13px; }
    .examples button:hover { border-color: var(--ai-accent); color: var(--ai-accent); }
    @media (max-width: 700px) { .calc-layout { grid-template-columns: 1fr; } }`
  ]
})
export class CloudVsLocalComponent {
  usage = { hours: 20, paramsB: 7, privacy: 'medium', speed: 'medium', budget: 50 };
  comparison = signal<any>(null);

  compare() {
    const { hours, paramsB, privacy, speed, budget } = this.usage;
    const localCost = Math.round(paramsB * 0.5 + hours * 0.1);
    const cloudCost = Math.round(hours * paramsB * 0.02);
    const cloudRecommendation = cloudCost <= budget * 0.8 && privacy !== 'high' && speed !== 'low';
    const localRecommendation = privacy === 'high' || hours > 200 || cloudCost > budget * 2;
    let recommendation = 'local';
    let recommendationText = 'Local computing offers better privacy and lower long-term costs. Your usage pattern favors ownership.';
    if (cloudRecommendation && !localRecommendation) {
      recommendation = 'cloud';
      recommendationText = 'Cloud is the right call here - cost-effective, quick setup, and privacy requirements are manageable.';
    } else if (cloudCost > localCost * 2) {
      recommendation = 'local';
      recommendationText = 'Local is dramatically cheaper at this usage level. Invest in hardware once and save every month.';
    } else {
      recommendation = 'hybrid';
      recommendationText = 'A hybrid approach works best: use cloud for experimentation and local for daily, private workloads.';
    }
    this.comparison.set({ localCost, cloudCost, localPrivacy: privacy === 'high' ? 'Excellent' : 'Good', cloudPrivacy: privacy === 'high' ? 'Poor' : privacy === 'medium' ? 'Moderate' : 'Good', localSpeed: speed === 'low' ? 'Good' : 'Excellent (no network)', cloudSpeed: speed === 'low' ? 'Slow' : speed === 'medium' ? 'Good' : 'Fast', recommendation, recommendationText });
  }

  quickExample(hours: number, paramsB: number, privacy: string, speed: string, budget: number) {
    this.usage = { hours, paramsB, privacy: privacy as any, speed: speed as any, budget };
    this.comparison.set(null);
    setTimeout(() => this.compare(), 50);
  }
}