import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

/** Placeholder for not-yet-built §5 sections — shows the section title + planned sub-pages. */
@Component({
  selector: 'ai-section-placeholder',
  standalone: true,
  imports: [MatIconModule, RouterLink],
  template: `
    <header class="sec-head">
      <h2>{{ title() }}</h2>
      @if (subtitle()) {
        <p>{{ subtitle() }}</p>
      }
    </header>

    @if (links().length) {
      <ul class="links">
        @for (l of links(); track l.label) {
          <li>
            <a [routerLink]="l.route">{{ l.label }}</a>
          </li>
        }
      </ul>
    }

    <p class="note">
      <mat-icon>construction</mat-icon>
      Planned for a later phase (see SCHEDULE.md). Foundation + routing are in place.
    </p>
  `,
  styles: [`
    .sec-head h2 { font-size: 28px; letter-spacing: -0.02em; margin: 0 0 6px; }
    .sec-head p { color: var(--ai-text-muted); margin: 0 0 20px; }
    .links { list-style: none; padding: 0; margin: 0 0 24px; display: flex; flex-wrap: wrap; gap: 8px; }
    .links a {
      display: inline-block; padding: 6px 14px; border-radius: var(--ai-radius-sm);
      background: var(--ai-surface); border: var(--ai-border); color: var(--ai-text);
      text-decoration: none; font-size: 14px;
    }
    .links a:hover { border-color: var(--ai-accent); color: var(--ai-accent); }
    .note { display: flex; align-items: center; gap: 8px; color: var(--ai-text-faint); font-size: 13px; }
    .note mat-icon { font-size: 18px; }
  `]
})
export class SectionPlaceholder {
  readonly title = input<string>('New Section');
  readonly subtitle = input<string>('');
  readonly links = input<{ label: string; route: string }[]>([]);
}
