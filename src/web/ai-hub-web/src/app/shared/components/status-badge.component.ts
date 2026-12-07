import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

/** StatusBadge — encodes the §43 semantic color system. Never color-only (text + icon). */
@Component({
  selector: 'ai-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [class]="'badge--' + kind()" [attr.aria-label]="label()">
      <span class="dot" aria-hidden="true"></span>
      <span class="txt">{{ label() }}</span>
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;
      line-height: 1.6; white-space: nowrap;
    }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex: none; }
    .badge--free    { color: var(--ai-free);    background: var(--ai-free-bg); }
    .badge--limited { color: var(--ai-limited); background: var(--ai-limited-bg); }
    .badge--removed { color: var(--ai-removed); background: var(--ai-removed-bg); }
    .badge--paid    { color: var(--ai-paid);    background: var(--ai-paid-bg); }
    .badge--info    { color: var(--ai-info);    background: var(--ai-info-bg); }
  `]
})
export class StatusBadge {
  /** kind: 'free' | 'limited' | 'removed' | 'info' | 'api' | 'link' (§43). */
  readonly kind = input<'free' | 'limited' | 'removed' | 'paid' | 'info' | 'api' | 'link'>('info');
  readonly label = input.required<string>();
}
