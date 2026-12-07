import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../../shared/models/api-response';

interface RssFeed {
  id: string;
  name: string;
  url: string;
  lastFetched: string;
  itemCount: number;
  active: boolean;
}

@Component({
  selector: 'ai-ingestion-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <div class="ingestion-shell">
      <h2>Ingestion Pipeline</h2>
      <p class="subtitle">Manage RSS feeds and automated data collection (§62).</p>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-icon>rss_feed</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ feeds().length }}</span>
            <span class="stat-label">Active Feeds</span>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon>article</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ totalItems() }}</span>
            <span class="stat-label">Total Articles</span>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon>schedule</mat-icon>
          <div class="stat-info">
            <span class="stat-value">{{ lastRun() }}</span>
            <span class="stat-label">Last Run</span>
          </div>
        </mat-card>
      </div>

      <div class="actions-bar">
        <button mat-raised-button color="primary" (click)="runNow()">
          <mat-icon>play_arrow</mat-icon> Run Now
        </button>
        <button mat-button (click)="showAddFeed = !showAddFeed">
          <mat-icon>add</mat-icon> Add Feed
        </button>
      </div>

      @if (showAddFeed) {
        <mat-card class="add-feed-card">
          <mat-card-header>
            <mat-card-title>Add RSS Feed</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="add-feed-form">
              <input type="text" [(ngModel)]="newFeedName" placeholder="Feed name" />
              <input type="url" [(ngModel)]="newFeedUrl" placeholder="https://example.com/feed.xml" />
              <button mat-raised-button color="primary" (click)="addFeed()">Add</button>
            </div>
          </mat-card-content>
        </mat-card>
      }

      <mat-card class="feeds-table-card">
        <mat-card-header>
          <mat-card-title>Configured Feeds</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <table class="feeds-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>URL</th>
                <th>Last Fetched</th>
                <th>Items</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (feed of feeds(); track feed.id) {
                <tr>
                  <td>{{ feed.name }}</td>
                  <td class="url-cell">{{ feed.url }}</td>
                  <td>{{ feed.lastFetched }}</td>
                  <td>{{ feed.itemCount }}</td>
                  <td>
                    <span class="status-badge" [class.active]="feed.active">
                      {{ feed.active ? 'Active' : 'Paused' }}
                    </span>
                  </td>
                  <td>
                    <button mat-icon-button color="primary" (click)="toggleFeed(feed)" aria-label="Toggle">
                      <mat-icon>{{ feed.active ? 'pause' : 'play_arrow' }}</mat-icon>
                    </button>
                    <button mat-icon-button color="warn" (click)="removeFeed(feed)" aria-label="Remove">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .ingestion-shell { padding: 24px; }
      .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
      .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
      .stat-card { display: flex; align-items: center; gap: 16px; padding: 16px; }
      .stat-card mat-icon { font-size: 40px; width: 40px; height: 40px; color: var(--ai-accent); }
      .stat-value { display: block; font-size: 24px; font-weight: 700; }
      .stat-label { font-size: 12px; color: var(--ai-text-muted); }
      .actions-bar { display: flex; gap: 12px; margin-bottom: 16px; }
      .add-feed-card { margin-bottom: 16px; }
      .add-feed-form { display: flex; gap: 12px; align-items: center; }
      .add-feed-form input { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
      .feeds-table { width: 100%; border-collapse: collapse; }
      .feeds-table th, .feeds-table td { padding: 12px; text-align: left; border-bottom: var(--ai-border); font-size: 14px; }
      .url-cell { max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .status-badge { padding: 2px 8px; border-radius: 12px; font-size: 12px; background: var(--ai-surface); }
      .status-badge.active { background: #d4edda; color: #155724; }
    `,
  ],
})
export class IngestionDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  feeds = signal<RssFeed[]>([]);
  showAddFeed = false;
  newFeedName = '';
  newFeedUrl = '';

  totalItems = () => this.feeds().reduce((sum, f) => sum + f.itemCount, 0);
  lastRun = () => '—';

  ngOnInit(): void {
    this.loadFeeds();
  }

  loadFeeds(): void {
    // Placeholder admin page — there is no ingestion/feeds backend endpoint
    // yet, so nothing is listed. Do not fabricate feeds here.
    this.feeds.set([]);
  }

  addFeed(): void {
    if (!this.newFeedName || !this.newFeedUrl) return;
    const newFeed: RssFeed = {
      id: `feed-${Date.now()}`,
      name: this.newFeedName,
      url: this.newFeedUrl,
      lastFetched: 'Never',
      itemCount: 0,
      active: true,
    };
    this.feeds.set([...this.feeds(), newFeed]);
    this.newFeedName = '';
    this.newFeedUrl = '';
    this.showAddFeed = false;
    this.snackBar.open(`Added feed "${newFeed.name}"`, 'OK', { duration: 2000 });
  }

  toggleFeed(feed: RssFeed): void {
    const updated = this.feeds().map(f =>
      f.id === feed.id ? { ...f, active: !f.active } : f
    );
    this.feeds.set(updated);
  }

  removeFeed(feed: RssFeed): void {
    this.feeds.set(this.feeds().filter(f => f.id !== feed.id));
    this.snackBar.open(`Removed "${feed.name}"`, 'OK', { duration: 2000 });
  }

  runNow(): void {
    this.snackBar.open('Ingestion job triggered (stub).', 'OK', { duration: 3000 });
  }
}
