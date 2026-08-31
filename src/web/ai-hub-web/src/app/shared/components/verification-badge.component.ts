import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * VerificationBadge — shows the confidence level (IDEA §4.2, §38):
 * Verified, Provider-reported, Community-reported, Estimated, Outdated, Unknown.
 * Never present estimated data as guaranteed fact.
 */
@Component({
  selector: 'ai-verification-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="vrf" [class]="'vrf--' + level()" [attr.title]="title()">
      <span class="ic" aria-hidden="true">{{ icon() }}</span>
      <span class="txt">{{ level() }}</span>
    </span>
  `,
  styles: [`
    .vrf { display: inline-flex; align-items: center; gap: 5px; font-size: 11px;
           padding: 1px 8px; border-radius: 6px; text-transform: capitalize; font-weight: 600; }
    .vrf--verified          { color: var(--ai-free);    background: var(--ai-free-bg); }
    .vrf--provider-reported  { color: var(--ai-info);    background: var(--ai-info-bg); }
    .vrf--community-reported { color: var(--ai-info);    background: var(--ai-info-bg); }
    .vrf--estimated         { color: var(--ai-limited); background: var(--ai-limited-bg); }
    .vrf--outdated          { color: var(--ai-removed); background: var(--ai-removed-bg); }
    .vrf--unknown           { color: var(--ai-text-faint); background: var(--ai-surface-2); }
  `]
})
export class VerificationBadge {
  readonly level = input<string>('unknown');

  readonly icon = () => {
    switch (this.level()) {
      case 'verified': return '✓';
      case 'estimated': return '~';
      case 'outdated': return '!';
      default: return '?';
    }
  };

  readonly title = () => `Confidence: ${this.level()}`;
}
