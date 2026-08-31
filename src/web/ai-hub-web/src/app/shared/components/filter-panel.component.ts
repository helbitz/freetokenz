import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export interface FilterState {
  query: string;
  minContext: number | null;
  hasApi: boolean;
  hasToolCalling: boolean;
  hasVision: boolean;
  minRequestsPerDay: number | null;
}

@Component({
  selector: 'ai-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <aside class="filters">
      <h3>Filters</h3>

      <div class="filter-group">
        <label class="filter-label">Search</label>
        <mat-form-field appearance="outline">
          <input matInput [(ngModel)]="query" (ngModelChange)="emitChange()" placeholder="Name, developer..." />
        </mat-form-field>
      </div>

      <div class="filter-group">
        <label class="filter-label">Context window</label>
        <mat-form-field appearance="outline">
          <mat-select [(ngModel)]="minContext" (selectionChange)="emitChange()">
            <mat-option [value]="null">Any</mat-option>
            <mat-option [value]="4096">4K+</mat-option>
            <mat-option [value]="8192">8K+</mat-option>
            <mat-option [value]="32768">32K+</mat-option>
            <mat-option [value]="128000">128K+</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div class="filter-group">
        <mat-checkbox [(ngModel)]="hasApi" (change)="emitChange()">Free API available</mat-checkbox>
        <mat-checkbox [(ngModel)]="hasToolCalling" (change)="emitChange()">Tool calling</mat-checkbox>
        <mat-checkbox [(ngModel)]="hasVision" (change)="emitChange()">Vision</mat-checkbox>
      </div>

      <div class="filter-group">
        <label class="filter-label">Min requests/day</label>
        <mat-form-field appearance="outline">
          <input matInput type="number" [(ngModel)]="minRequestsPerDay" (ngModelChange)="emitChange()" placeholder="e.g. 100" />
        </mat-form-field>
      </div>
    </aside>
  `,
  styles: [`
    .filters { background: var(--ai-surface); border: var(--ai-border); border-radius: var(--ai-radius-md); padding: 16px; height: fit-content; }
    .filters h3 { font-size: 15px; font-weight: 600; margin: 0 0 12px; }
    .filter-group { margin-bottom: 16px; }
    .filter-label { font-size: 12px; color: var(--ai-text-muted); display: block; margin-bottom: 4px; }
    .filter-group mat-checkbox { display: block; margin-bottom: 6px; }
  `]
})
export class FilterPanelComponent {
  query = '';
  minContext: number | null = null;
  hasApi = false;
  hasToolCalling = false;
  hasVision = false;
  minRequestsPerDay: number | null = null;

  filterChange = output<FilterState>();

  emitChange() {
    this.filterChange.emit({
      query: this.query,
      minContext: this.minContext,
      hasApi: this.hasApi,
      hasToolCalling: this.hasToolCalling,
      hasVision: this.hasVision,
      minRequestsPerDay: this.minRequestsPerDay
    });
  }
}
