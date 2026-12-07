import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from "@angular/material/select";
import { MatTooltipModule } from "@angular/material/tooltip";
import { CompareService } from '../../../core/compare.service';

export interface HardwareComparison {
  slug: string;
  name: string;
  tier: 'budget' | 'midrange' | 'high-end' | 'enterprise';
  vram: number;
  vramType: string;
  memoryBandwidth: number;
  fp16Tflops: number;
  int8Tflops: number;
  powerDraw: number;
  price: number;
  pricePerVramGB: number;
  bestFor: string;
  variants: string[];
  available: boolean;
}

@Component({
  selector: 'ai-hardware-compare',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatTooltipModule,
    MatTableModule, MatSortModule, MatSelectModule],
  template: `
    <header class="sec-head">
      <h1>Hardware Comparison</h1>
      <p class="sub">Compare GPUs and accelerators side-by-side for local AI inference (§23, §33).</p>
      <div class="controls">
        <mat-form-field appearance="outline" style="width:180px">
          <mat-label>Sort by</mat-label>
          <mat-select [value]="sortBy()" (selectionChange)="sortBy.set($event.value); sortData()">
            <mat-option value="name">Name</mat-option>
            <mat-option value="vram">VRAM</mat-option>
            <mat-option value="price">Price</mat-option>
            <mat-option value="pricePerVramGB">Price/GB</mat-option>
            <mat-option value="int8Tflops">Compute</mat-option>
            <mat-option value="powerDraw">Power</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:180px">
          <mat-label>Tier</mat-label>
          <mat-select [value]="filter()" (selectionChange)="filter.set($event.value); applyFilter()">
            <mat-option value="all">All tiers</mat-option>
            <mat-option value="budget">Budget (< $500)</mat-option>
            <mat-option value="midrange">Mid-range ($500–$1500)</mat-option>
            <mat-option value="high-end">High-end ($1500–$3000)</mat-option>
            <mat-option value="enterprise">Enterprise ($3000+)</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
    </header>

    <p *ngIf="loading()" class="muted">Loading hardware…</p>
    <p *ngIf="error()" class="error">{{ error() }}</p>

    <div class="comparison-section" *ngIf="filteredData().length">
      <table mat-table [dataSource]="filteredData()" class="comparison-table">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Hardware</th>
          <td mat-cell *matCellDef="let row">
            <div class="hardware-name">{{ row.name }}</div>
            <div class="hardware-tier">{{ row.tier }} · {{ row.vramType }}</div>
          </td>
        </ng-container>

        <ng-container matColumnDef="vram">
          <th mat-header-cell *matHeaderCellDef>VRAM</th>
          <td mat-cell *matCellDef="let row">{{ formatNumber(row.vram) }} GB</td>
        </ng-container>

        <ng-container matColumnDef="memoryBandwidth">
          <th mat-header-cell *matHeaderCellDef>Bandwidth</th>
          <td mat-cell *matCellDef="let row">{{ formatNumber(row.memoryBandwidth) }} GB/s</td>
        </ng-container>

        <ng-container matColumnDef="fp16Tflops">
          <th mat-header-cell *matHeaderCellDef>FP16 TFLOPS</th>
          <td mat-cell *matCellDef="let row">{{ row.fp16Tflops.toFixed(1) }}</td>
        </ng-container>

        <ng-container matColumnDef="int8Tflops">
          <th mat-header-cell *matHeaderCellDef>INT8 TFLOPS</th>
          <td mat-cell *matCellDef="let row">{{ row.int8Tflops.toFixed(1) }}</td>
        </ng-container>

        <ng-container matColumnDef="powerDraw">
          <th mat-header-cell *matHeaderCellDef>Power</th>
          <td mat-cell *matCellDef="let row">{{ row.powerDraw }} W</td>
        </ng-container>

        <ng-container matColumnDef="price">
          <th mat-header-cell *matHeaderCellDef>Price</th>
          <td mat-cell *matCellDef="let row">{{ row.price | currency:'USD':'symbol':'1.0-0' }}</td>
        </ng-container>

        <ng-container matColumnDef="pricePerVramGB">
          <th mat-header-cell *matHeaderCellDef>$/GB VRAM</th>
          <td mat-cell *matCellDef="let row">{{ row.pricePerVramGB.toFixed(2) }}</td>
        </ng-container>

        <ng-container matColumnDef="bestFor">
          <th mat-header-cell *matHeaderCellDef>Best For</th>
          <td mat-cell *matCellDef="let row">{{ row.bestFor }}</td>
        </ng-container>

        <ng-container matColumnDef="variants">
          <th mat-header-cell *matHeaderCellDef>Variants</th>
          <td mat-cell *matCellDef="let row">
            <div class="variants">
              @for (v of row.variants; track v) {
                <span class="variant">{{ v }}</span>
              }
            </div>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button (click)="toggleSelect(row)" matTooltip="Compare">
              <mat-icon>{{ isSelected(row) ? 'check_circle' : 'add_circle_outline' }}</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="comparison-row"
          [class.selected]="isSelected(row.slug)"
          [class.available]="row.available"
          [class.unavailable]="!row.available"
          (click)="toggleSelect(row)"></tr>
      </table>
    </div>

    <p *ngIf="!filteredData().length && !loading()" class="empty-main">No hardware matches the current filter.</p>

    <section class="compare-results" *ngIf="compareService.selected().length >= 2">
      <h2>Side-by-Side</h2>
      <div class="compare-grid">
        @for (slug of compareService.selected(); track slug) {
          @if (getHardware(slug); as hw) {
            <div class="compare-card" [class.available]="hw.available">
              <h3>{{ hw.name }}</h3>
              <p class="tier">{{ hw.tier }} · {{ hw.vramType }}</p>
              <div class="compare-features">
                <div class="feature">
                  <span class="feature-label">VRAM</span>
                  <span class="feature-value">{{ formatNumber(hw.vram) }} GB</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Bandwidth</span>
                  <span class="feature-value">{{ formatNumber(hw.memoryBandwidth) }} GB/s</span>
                </div>
                <div class="feature">
                  <span class="feature-label">FP16</span>
                  <span class="feature-value">{{ hw.fp16Tflops.toFixed(1) }} TFLOPS</span>
                </div>
                <div class="feature">
                  <span class="feature-label">INT8</span>
                  <span class="feature-value">{{ hw.int8Tflops.toFixed(1) }} TFLOPS</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Power</span>
                  <span class="feature-value">{{ hw.powerDraw }} W</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Price</span>
                  <span class="feature-value">{{ hw.price | currency:'USD':'symbol':'1.0-0' }}</span>
                </div>
                <div class="feature">
                  <span class="feature-label">$/GB</span>
                  <span class="feature-value">{{ hw.pricePerVramGB.toFixed(2) }}</span>
                </div>
                <div class="feature">
                  <span class="feature-label">Best For</span>
                  <span class="feature-value">{{ hw.bestFor }}</span>
                </div>
              </div>
              <div class="variant-list">
                <p class="variant-label">Variants:</p>
                <div class="variants-inline">
                  @for (v of hw.variants; track v) {
                    <span class="variant">{{ v }}</span>
                  }
                </div>
              </div>
            </div>
          }
        }
      </div>
    </section>

    <section class="tier-guide">
      <h2>Hardware Tier Guide</h2>
      <div class="tier-grid">
        <div class="tier-card budget">
          <h3>Budget ($0–$500)</h3>
          <p>Entry-level cards that can run 7B models at Q4 quantization. Good for learning and light inference.</p>
          <div class="tier-examples">
            <span>RTX 3050 6GB</span>
            <span>RTX 3060 12GB</span>
            <span>RTX 4060 8GB</span>
            <span>RX 7600 16GB</span>
          </div>
        </div>
        <div class="tier-card midrange">
          <h3>Mid-Range ($500–$1500)</h3>
          <p>The sweet spot for local AI — can run 13B-34B models comfortably and 70B models at Q4 with enough VRAM.</p>
          <div class="tier-examples">
            <span>RTX 3090 24GB</span>
            <span>RTX 4070 Ti 16GB</span>
            <span>RTX 4080 16GB</span>
            <span>RTX 4090 24GB</span>
            <span>RX 7900 XT 24GB</span>
          </div>
        </div>
        <div class="tier-card high-end">
          <h3>High-End ($1500–$3000)</h3>
          <p>Enthusiast cards for the largest models and highest throughput. 24GB+ VRAM for running 70B models at higher quantization levels.</p>
          <div class="tier-examples">
            <span>RTX 4090 24GB</span>
            <span> RTX 6000 Ada 48GB</span>
            <span>A5000 24GB</span>
          </div>
        </div>
        <div class="tier-card enterprise">
          <h3>Enterprise ($3000+)</h3>
          <p>Data-center GPUs for serious multi-user serving. Highest memory bandwidth and multi-GPU support.</p>
          <div class="tier-examples">
            <span>A100 40/80GB</span>
            <span>H100 80GB</span>
            <span>H200 141GB</span>
            <span>B200 192GB</span>
            <span>MI300X 192GB</span>
          </div>
        </div>
      </div>
      <p class="tier-note">Prices are approximate for new retail — used markets can offer significant savings. VRAM is the limiting factor for model size; bandwidth determines inference speed.</p>
    </section>
  `,
  styles: [`
    .sec-head { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; }
    .sec-head h1 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sub { color: var(--ai-text-muted); margin: 0; }
    .controls { display: flex; gap: 12px; align-items: flex-start; }
    .comparison-section { background: var(--ai-surface); border: var(--ai-border);
      border-radius: var(--ai-radius); overflow: hidden; margin-bottom: 32px; }
    .comparison-table { width: 100%; }
    .comparison-table th { background: var(--ai-surface-elevated); font-size: 12px; text-transform: uppercase;
      letter-spacing: 0.04em; color: var(--ai-text-muted); font-weight: 500; padding: 10px 12px; }
    .comparison-table td { padding: 10px 12px; border-bottom: var(--ai-border-subtle); font-size: 13px; vertical-align: middle; }
    .comparison-row { cursor: pointer; transition: background 0.15s; }
    .comparison-row:hover { background: var(--ai-surface-elevated); }
    .comparison-row.selected { background: var(--ai-accent-weak); }
    .comparison-row.unavailable { opacity: 0.5; }
    .hardware-name { font-weight: 600; color: var(--ai-text); }
    .hardware-tier { font-size: 11px; color: var(--ai-text-faint); text-transform: capitalize; margin-top: 2px; }
    .variants { display: flex; gap: 4px; flex-wrap: wrap; }
    .variant { background: var(--ai-surface-elevated); padding: 1px 6px; border-radius: 4px;
      color: var(--ai-text-muted); font-size: 11px; }
    .empty-main { color: var(--ai-text-muted); text-align: center; padding: 48px 0; }
    .compare-results { margin-top: 32px; padding: 20px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); }
    .compare-results h2 { font-size: 22px; margin: 0 0 16px; }
    .compare-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
    .compare-card { background: var(--ai-surface-elevated); border: var(--ai-border); border-radius: var(--ai-radius);
      padding: 14px; }
    .compare-card h3 { font-size: 15px; margin: 0 0 2px; }
    .compare-card .tier { color: var(--ai-text-faint); font-size: 12px; text-transform: capitalize; margin-bottom: 12px; }
    .compare-features { display: grid; gap: 6px; }
    .feature { display: flex; justify-content: space-between; font-size: 13px; padding: 3px 0; }
    .feature-label { color: var(--ai-text-muted); }
    .feature-value { color: var(--ai-text); font-weight: 500; font-variant-numeric: tabular-nums; }
    .variant-list { margin-top: 10px; padding-top: 10px; border-top: var(--ai-border-subtle); }
    .variant-label { font-size: 11px; color: var(--ai-text-faint); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 4px; }
    .variants-inline { display: flex; flex-wrap: wrap; gap: 4px; }
    .tier-guide { margin-top: 32px; padding: 20px; background: var(--ai-surface);
      border: var(--ai-border); border-radius: var(--ai-radius); }
    .tier-guide h2 { font-size: 22px; margin: 0 0 16px; }
    .tier-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 14px; }
    .tier-card { padding: 14px; border-radius: var(--ai-radius); border: var(--ai-border); }
    .tier-card h3 { font-size: 14px; margin: 0 0 6px; }
    .budget h3 { color: #2e7d32; }
    .midrange h3 { color: #1565c0; }
    .high-end h3 { color: #7b1fa2; }
    .enterprise h3 { color: #b71c1c; }
    .tier-card p { color: var(--ai-text-muted); margin: 0 0 8px; font-size: 13px; line-height: 1.4; }
    .tier-examples { display: flex; flex-wrap: wrap; gap: 6px; }
    .tier-examples span { background: var(--ai-surface-elevated); padding: 2px 8px; border-radius: 4px;
      font-size: 12px; color: var(--ai-text); }
    .tier-note { color: var(--ai-text-faint); font-size: 12px; font-style: italic; }
  `]
})
export class HardwareCompareComponent implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly compareService = inject(CompareService);
  loading = signal(true);
  error = signal('');
  data = signal<HardwareComparison[]>([]);
  filteredData = signal<HardwareComparison[]>([]);
  sortBy = signal<string>('name');
  filter = signal<string>('all');
  displayedColumns = ['name', 'vram', 'memoryBandwidth', 'fp16Tflops', 'int8Tflops',
    'powerDraw', 'price', 'pricePerVramGB', 'bestFor', 'variants', 'actions'];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.data.set([
      { slug: 'rtx-3050-6gb', name: 'RTX 3050', tier: 'budget', vram: 6, vramType: 'GDDR6', memoryBandwidth: 224, fp16Tflops: 12.2, int8Tflops: 24.3, powerDraw: 150, price: 200, pricePerVramGB: 33.33, bestFor: '7B Q4', variants: ['6GB'], available: true },
      { slug: 'rtx-3060-12gb', name: 'RTX 3060', tier: 'budget', vram: 12, vramType: 'GDDR6', memoryBandwidth: 360, fp16Tflops: 13.4, int8Tflops: 26.8, powerDraw: 170, price: 330, pricePerVramGB: 27.50, bestFor: '13B Q4', variants: ['12GB'], available: true },
      { slug: 'rtx-4060-8gb', name: 'RTX 4060', tier: 'budget', vram: 8, vramType: 'GDDR6', memoryBandwidth: 272, fp16Tflops: 22.1, int8Tflops: 44.3, powerDraw: 115, price: 290, pricePerVramGB: 36.25, bestFor: '7B Q4', variants: ['8GB', '16GB'], available: true },
      { slug: 'rx-7600-16gb', name: 'RX 7600', tier: 'budget', vram: 16, vramType: 'GDDR6', memoryBandwidth: 284, fp16Tflops: 19.8, int8Tflops: 39.6, powerDraw: 165, price: 270, pricePerVramGB: 16.88, bestFor: '13B Q4', variants: ['16GB'], available: true },
      { slug: 'rtx-3090-24gb', name: 'RTX 3090', tier: 'midrange', vram: 24, vramType: 'GDDR6X', memoryBandwidth: 936, fp16Tflops: 35.6, int8Tflops: 71.1, powerDraw: 350, price: 650, pricePerVramGB: 27.08, bestFor: '34B Q4', variants: ['24GB'], available: true },
      { slug: 'rtx-4070-ti-16gb', name: 'RTX 4070 Ti', tier: 'midrange', vram: 16, vramType: 'GDDR6X', memoryBandwidth: 504, fp16Tflops: 40.0, int8Tflops: 80.0, powerDraw: 285, price: 750, pricePerVramGB: 46.88, bestFor: '13B Q4', variants: ['16GB'], available: true },
      { slug: 'rtx-4070-ti-super-16gb', name: 'RTX 4070 Ti Super', tier: 'midrange', vram: 16, vramType: 'GDDR6X', memoryBandwidth: 504, fp16Tflops: 40.9, int8Tflops: 81.8, powerDraw: 285, price: 799, pricePerVramGB: 49.94, bestFor: '13B Q4', variants: ['16GB'], available: true },
      { slug: 'rtx-4080-16gb', name: 'RTX 4080', tier: 'midrange', vram: 16, vramType: 'GDDR6X', memoryBandwidth: 716, fp16Tflops: 67.0, int8Tflops: 134.0, powerDraw: 320, price: 1200, pricePerVramGB: 75.00, bestFor: '13B Q4', variants: ['16GB'], available: true },
      { slug: 'rtx-4090-24gb', name: 'RTX 4090', tier: 'high-end', vram: 24, vramType: 'GDDR6X', memoryBandwidth: 1008, fp16Tflops: 82.6, int8Tflops: 165.1, powerDraw: 450, price: 1700, pricePerVramGB: 70.83, bestFor: '34B Q4 / 70B Q2', variants: ['24GB'], available: true },
      { slug: 'rx-7900-xt-24gb', name: 'RX 7900 XT', tier: 'midrange', vram: 24, vramType: 'GDDR6', memoryBandwidth: 800, fp16Tflops: 56.0, int8Tflops: 112.0, powerDraw: 300, price: 850, pricePerVramGB: 35.42, bestFor: '34B Q4', variants: ['24GB'], available: true },
      { slug: 'a5000-24gb', name: 'A5000', tier: 'high-end', vram: 24, vramType: 'GDDR6', memoryBandwidth: 768, fp16Tflops: 27.8, int8Tflops: 55.6, powerDraw: 230, price: 3500, pricePerVramGB: 145.83, bestFor: 'Professional workstation', variants: ['24GB'], available: true },
      { slug: 'rtx-6000-ada-48gb', name: 'RTX 6000 Ada', tier: 'high-end', vram: 48, vramType: 'GDDR6', memoryBandwidth: 960, fp16Tflops: 84.0, int8Tflops: 168.0, powerDraw: 300, price: 6800, pricePerVramGB: 141.67, bestFor: '70B Q4', variants: ['48GB'], available: true },
      { slug: 'a100-40gb', name: 'A100', tier: 'enterprise', vram: 40, vramType: 'HBM2e', memoryBandwidth: 1555, fp16Tflops: 78.0, int8Tflops: 312.0, powerDraw: 400, price: 10000, pricePerVramGB: 250.00, bestFor: 'Multi-GPU serving', variants: ['40GB', '80GB'], available: true },
      { slug: 'a100-80gb', name: 'A100 80GB', tier: 'enterprise', vram: 80, vramType: 'HBM2e', memoryBandwidth: 2039, fp16Tflops: 78.0, int8Tflops: 312.0, powerDraw: 400, price: 15000, pricePerVramGB: 187.50, bestFor: '70B+ Q4', variants: ['80GB'], available: true },
      { slug: 'h100-80gb', name: 'H100', tier: 'enterprise', vram: 80, vramType: 'HBM3', memoryBandwidth: 3350, fp16Tflops: 197.9, int8Tflops: 791.6, powerDraw: 700, price: 35000, pricePerVramGB: 437.50, bestFor: 'Multi-GPU, largest models', variants: ['80GB', '80GB SXM'], available: true },
      { slug: 'h200-141gb', name: 'H200', tier: 'enterprise', vram: 141, vramType: 'HBM3e', memoryBandwidth: 4750, fp16Tflops: 197.9, int8Tflops: 791.6, powerDraw: 700, price: 45000, pricePerVramGB: 319.15, bestFor: 'Largest models, fastest', variants: ['141GB'], available: true },
      { slug: 'mi300x-192gb', name: 'MI300X', tier: 'enterprise', vram: 192, vramType: 'HBM3e', memoryBandwidth: 5300, fp16Tflops: 133.0, int8Tflops: 532.0, powerDraw: 750, price: 40000, pricePerVramGB: 208.33, bestFor: 'Multi-model serving', variants: ['192GB'], available: true },
    ]);
    this.applyFilter();
    this.loading.set(false);
  }

  applyFilter() {
    const f = this.filter();
    let result = this.data();
    if (f !== 'all') {
      const priceMap: Record<string, [number, number]> = {
        budget: [0, 500], midrange: [500, 1500], 'high-end': [1500, 3000], enterprise: [3000, Infinity]
      };
      const [min, max] = priceMap[f] ?? [0, Infinity];
      result = result.filter(d => d.price >= min && d.price < max);
    }
    this.filteredData.set([...result]);
  }

  sortData() {
    const sorted = [...this.filteredData()];
    const field = this.sortBy();
    if (field === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => (a[field as keyof HardwareComparison] as number) - (b[field as keyof HardwareComparison] as number));
    }
    this.filteredData.set(sorted);
  }

  formatNumber(n: number): string {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
  }

  isSelected(slug: string): boolean { return this.compareService.selected().includes(slug); }
  toggleSelect(row: HardwareComparison) {
    if (row.available) this.compareService.toggle(row.slug);
  }
  getHardware(slug: string): HardwareComparison | undefined { return this.data().find(d => d.slug === slug); }
}
