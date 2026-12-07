import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

/** FreshnessBadge — shows data age per §40 categories (🟢 <24h, 🟡 1-7d, 🟠 7-30d, 🔴 >30d, ⚪ unknown). */
@Component({
  selector: 'ai-freshness-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="fresh" [class]="'fresh--' + cat()" [attr.title]="titleText()" [attr.aria-label]="titleText()">
      <span class="ic" aria-hidden="true">{{ icon() }}</span>
      <span class="txt">{{ labelText() }}</span>
    </span>
  `,
  styles: [`
    .fresh { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--ai-text-muted); }
    .ic { font-size: 11px; }
    .fresh--verified  { color: var(--ai-free); }
    .fresh--recent    { color: var(--ai-limited); }
    .fresh--aging     { color: var(--ai-removed); }
    .fresh--stale     { color: var(--ai-removed); }
    .fresh--unknown   { color: var(--ai-text-faint); }
  `]
})
export class FreshnessBadge {
  /** ISO date string of last verification. */
  readonly lastVerified = input<string | null | undefined>(undefined);
  readonly fresh = input<'fresh' | 'cool' | 'new' | 'old' | 'stale'>('cool');

  readonly cat = computed<'verified' | 'recent' | 'aging' | 'stale' | 'unknown'>(() => {
    const v = this.lastVerified();
    if (!v) return 'unknown';
    const days = (Date.now() - new Date(v).getTime()) / 86_400_000;
    if (days < 1) return 'verified';
    if (days < 7) return 'recent';
    if (days < 30) return 'aging';
    return 'stale';
  });

  readonly icon = computed(() => {
    switch (this.cat()) {
      case 'verified': return '🟢';
      case 'recent': return '🟡';
      case 'aging': return '🟠';
      case 'stale': return '🔴';
      default: return '⚪';
    }
  });

  readonly labelText = computed(() => {
    const v = this.lastVerified();
    if (!v) return 'unverified';
    const ms = Date.now() - new Date(v).getTime();
    const days = Math.floor(ms / 86_400_000);
    if (days < 1) return `verified ${Math.max(1, Math.floor(ms / 3_600_000))}h ago`;
    return `verified ${days}d ago`;
  });

  readonly titleText = computed(() => `Last verified: ${this.lastVerified() ?? 'unknown'}`);
}
