import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../../shared/models/api-response';

@Component({
  selector: 'ai-review-submit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    MatCheckboxModule,
  ],
  template: `
    <div class="review-shell">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Submit a Review</mat-card-title>
          <mat-card-subtitle>Share your experience with a model or provider (§5.3).</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline">
              <mat-label>Model / Provider</mat-label>
              <mat-select [(ngModel)]="form.targetSlug" name="targetSlug" required>
                <mat-option value="gpt-4o">GPT-4o (OpenAI)</mat-option>
                <mat-option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Anthropic)</mat-option>
                <mat-option value="gemini-2-5-pro">Gemini 2.5 Pro (Google)</mat-option>
                <mat-option value="llama-3-70b">Llama 3 70B (Meta)</mat-option>
                <mat-option value="qwen-3-72b">Qwen 3 72B (Alibaba)</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Rating (1-5)</mat-label>
              <mat-select [(ngModel)]="form.rating" name="rating" required>
                <mat-option [value]="5">★★★★★ Excellent</mat-option>
                <mat-option [value]="4">★★★★☆ Good</mat-option>
                <mat-option [value]="3">★★★☆☆ Average</mat-option>
                <mat-option [value]="2">★★☆☆☆ Below Average</mat-option>
                <mat-option [value]="1">★☆☆☆☆ Poor</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Review Title</mat-label>
              <input matInput [(ngModel)]="form.title" name="title" required placeholder="Summarize your experience" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Pros (one per line)</mat-label>
              <textarea matInput rows="3" [(ngModel)]="form.pros" name="pros" placeholder="Fast response times&#10;Good documentation"></textarea>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Cons (one per line)</mat-label>
              <textarea matInput rows="3" [(ngModel)]="form.cons" name="cons" placeholder="Expensive at scale&#10;Rate limits"></textarea>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Detailed Review</mat-label>
              <textarea matInput rows="6" [(ngModel)]="form.body" name="body" placeholder="Share your experience in detail..."></textarea>
            </mat-form-field>

            <div class="checkbox-row">
              <mat-checkbox [(ngModel)]="form.verifiedUse" name="verifiedUse">
                I have used this model/provider
              </mat-checkbox>
            </div>

            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit">Submit Review</button>
              <button mat-button type="button" (click)="resetForm()">Cancel</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .review-shell { max-width: 600px; margin: 0 auto; padding: 24px; }
      mat-form-field { width: 100%; margin-bottom: 12px; }
      .checkbox-row { margin: 12px 0; }
      .form-actions { display: flex; gap: 8px; margin-top: 16px; }
    `,
  ],
})
export class ReviewSubmitComponent implements OnInit {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  form = {
    targetSlug: '',
    rating: 0,
    title: '',
    pros: '',
    cons: '',
    body: '',
    verifiedUse: false,
  };

  ngOnInit(): void {}

  onSubmit(): void {
    // Real route: CommunityController is at /api/community/* ([Route("api/[controller]")]).
    // NOTE: server ReviewDto targets by Guid (ModelId/ProviderId/...) and needs a
    // real UserId — slug-based targeting and identity require the Phase 5 auth work.
    this.http
      .post<ApiResponse<any>>('/api/community/reviews', this.form)
      .subscribe({
        next: () => {
          this.snackBar.open('Review submitted successfully!', 'OK', { duration: 3000 });
          this.resetForm();
        },
        error: (err) => {
          // Never claim success on failure, and never discard the user's draft.
          const detail = err?.status ? `server returned ${err.status}` : 'API unreachable';
          this.snackBar.open(`Review submission failed — ${detail}. Your draft was kept.`, 'OK', { duration: 6000 });
        },
      });
  }

  resetForm(): void {
    this.form = {
      targetSlug: '',
      rating: 0,
      title: '',
      pros: '',
      cons: '',
      body: '',
      verifiedUse: false,
    };
  }
}
