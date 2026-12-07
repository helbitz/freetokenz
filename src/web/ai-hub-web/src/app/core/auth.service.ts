import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { ApiResponse } from '../shared/models/api-response';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  reputationLevel: string | null;
  reputationScore: number;
  isAdmin: boolean;
}

/// <summary>
/// Session identity for the SPA (cookie-backed, §31/§63). State lives in
/// signals; the /api/auth/me probe runs once, client-side only, so prerendered
/// output stays deterministic and anonymous.
/// </summary>
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly user = signal<AuthUser | null>(null);
  readonly checked = signal(false);
  readonly loading = signal(false);

  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.isAdmin ?? false);

  /** Probes /api/auth/me once per app instance (browser only). */
  ensureLoaded(): void {
    if (!this.isBrowser || this.checked() || this.loading()) return;
    this.loading.set(true);
    this.http.get<ApiResponse<AuthUser>>('/api/auth/me').subscribe({
      next: (res) => { this.user.set(res.data ?? null); this.checked.set(true); this.loading.set(false); },
      // 401 (anonymous) and transport errors both mean "not signed in".
      error: () => { this.user.set(null); this.checked.set(true); this.loading.set(false); },
    });
  }

  login(email: string, password: string) {
    return new Promise<AuthUser>((resolve, reject) => {
      this.http.post<ApiResponse<AuthUser>>('/api/auth/login', { email, password }).subscribe({
        next: (res) => {
          if (res.data) { this.user.set(res.data); resolve(res.data); }
          else reject(new Error('Login failed'));
        },
        error: reject,
      });
    });
  }

  register(email: string, password: string, displayName?: string) {
    return new Promise<AuthUser>((resolve, reject) => {
      this.http.post<ApiResponse<AuthUser>>('/api/auth/register', { email, password, displayName }).subscribe({
        next: (res) => {
          if (res.data) { this.user.set(res.data); resolve(res.data); }
          else reject(new Error('Registration failed'));
        },
        error: reject,
      });
    });
  }

  logout(): void {
    this.http.post('/api/auth/logout', {}).subscribe({
      complete: () => { this.user.set(null); this.checked.set(true); },
      error: () => { this.user.set(null); },
    });
  }
}
