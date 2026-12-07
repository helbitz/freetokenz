import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../shared/models/api-response';

type ApiDoc = {
  name: string;
  version: string;
  baseUrl: string;
  authentication: {
    header: string;
    howToGetKey: string;
    note: string;
  };
  rateLimit: {
    windowMinutes: number;
    limit: number;
  };
  endpoints: Array<{
    method: string;
    path: string;
    description: string;
  }>;
};

@Component({
  selector: 'app-docs',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="page">
      <h1>Public API</h1>
      <p *ngIf="loading()">Loading API docs...</p>
      <p *ngIf="error()" class="error">{{ error() }}</p>

      <div *ngIf="docs() as docs" class="docs">
        <p><strong>Version:</strong> {{ docs.version }}</p>
        <p><strong>Base URL:</strong> <code>{{ docs.baseUrl }}</code></p>

        <div class="block">
          <h3>Authentication</h3>
          <p>Header: <code>{{ docs.authentication.header }}</code></p>
          <p class="muted">API keys are issued via <code>POST /api/keys</code> — self-service UI coming with account features.</p>
          <p class="muted">{{ docs.authentication.note }}</p>
        </div>

        <div class="block">
          <h3>Rate limit</h3>
          <p>{{ docs.rateLimit.limit }} requests per {{ docs.rateLimit.windowMinutes }} minute(s).</p>
        </div>

        <div class="block">
          <h3>Endpoints</h3>
          <table>
            <thead>
              <tr><th>Method</th><th>Path</th><th>Description</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let endpoint of docs.endpoints">
                <td><code>{{ endpoint.method }}</code></td>
                <td><code>{{ endpoint.path }}</code></td>
                <td>{{ endpoint.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 1rem 0; }
    .error { color: #b00020; }
    .muted { color: #666; }
    .block { margin-top: 1.5rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 0.6rem; border-bottom: 1px solid #ddd; text-align: left; vertical-align: top; }
    code { background: #f4f4f5; padding: 0.2rem 0.4rem; border-radius: 4px; }
  `]
})
export class DocsComponent {
  http = inject(HttpClient);
  docs = signal<ApiDoc | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor() {
    this.http.get<ApiResponse<ApiDoc>>('/api/docs/public-api').subscribe({
      next: (response) => {
        if (response.success && response.data) this.docs.set(response.data);
        else this.error.set('Failed to load API docs.');
        this.loading.set(false);
      },
      error: () => { this.error.set('Failed to load API docs.'); this.loading.set(false); }
    });
  }
}
