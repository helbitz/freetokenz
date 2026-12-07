import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../core/theme.service';
import { AuthService } from '../core/auth.service';

/** App shell — top navigation reflecting the §5 information architecture. */
@Component({
  selector: 'ai-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  templateUrl: './shell.html',
  styleUrl: './shell.scss'
})
export class Shell {
  private readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  readonly isDark = this.theme.theme;

  constructor() {
    // Session probe — no-op during SSR/prerender (guarded inside the service).
    this.auth.ensureLoaded();
  }

  // §5 navigation
  readonly nav = [
    { label: 'Home', route: '/' },
    { label: 'Discover', route: '/discover' },
    { label: 'Compare', route: '/compare' },
    { label: 'Local AI', route: '/local-ai' },
    { label: 'Learn', route: '/learn' },
    { label: 'News', route: '/news' },
    { label: 'Community', route: '/community' },
    { label: 'Alerts', route: '/alerts' }
  ];

  toggleTheme() { this.theme.toggle(); }

  signOut() { this.auth.logout(); }
}
