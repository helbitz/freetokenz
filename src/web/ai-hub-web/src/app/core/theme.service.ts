import { Injectable, signal, effect, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/// <summary>
/// Theme service — dark mode is first-class (IDEA §44). Persists preference
/// and toggles the `data-theme` attribute on <html>. Guarded for SSR (no
/// localStorage/document on the server during prerender).
/// </summary>
export type ThemeMode = 'dark' | 'light';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<ThemeMode>('dark');
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    if (this.isBrowser) {
      const saved = localStorage.getItem('ai-theme') as ThemeMode | null;
      if (saved === 'light' || saved === 'dark') {
        this.theme.set(saved);
      }
    }

    effect(() => {
      const mode = this.theme();
      if (this.isBrowser) {
        document.documentElement.setAttribute('data-theme', mode);
        localStorage.setItem('ai-theme', mode);
      }
    });
  }

  toggle(): void {
    this.theme.update(t => (t === 'dark' ? 'light' : 'dark'));
  }
}
