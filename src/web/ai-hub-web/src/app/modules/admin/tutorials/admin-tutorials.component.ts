import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../../shared/models/api-response';

@Component({
  selector: 'ai-admin-tutorials',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,

    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTabsModule,
    MatTableModule,
    MatCheckboxModule,
    MatSelectModule,
  ],
  template: `
    <div class="admin-shell">
      <h2>Content Management — Tutorials</h2>
      <p class="subtitle">Add, edit, or archive tutorials that appear in the Learn section (§4.3).</p>

      <mat-tab-group>
        <mat-tab label="All Tutorials">
          <div class="tab-content">
            <div class="actions-bar">
              <button mat-raised-button color="primary" (click)="startNew()">
                <mat-icon>add</mat-icon> New Tutorial
              </button>
              <input
                type="search"
                placeholder="Search tutorials..."
                [(ngModel)]="searchQuery"
                class="search-input"
              />
            </div>

            <table mat-table [dataSource]="filteredTutorials()" class="tutorials-table">
              <ng-container matColumnDef="title">
                <th mat-header-cell *matHeaderCellDef>Title</th>
                <td mat-cell *matCellDef="let t">{{ t.title }}</td>
              </ng-container>

              <ng-container matColumnDef="category">
                <th mat-header-cell *matHeaderCellDef>Category</th>
                <td mat-cell *matCellDef="let t">{{ t.category }}</td>
              </ng-container>

              <ng-container matColumnDef="difficulty">
                <th mat-header-cell *matHeaderCellDef>Difficulty</th>
                <td mat-cell *matCellDef="let t">{{ t.difficulty }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let t">
                  <span class="status-pill" [class.active]="t.published">
                    {{ t.published ? 'Published' : 'Draft' }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let t">
                  <button mat-icon-button color="primary" (click)="editTutorial(t)" aria-label="Edit">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="deleteTutorial(t)" aria-label="Delete">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>
          </div>
        </mat-tab>

        <mat-tab label="Editor">
          <div class="tab-content editor-tab">
            <mat-card>
              <mat-card-header>
                <mat-card-title>{{ editingId() ? 'Edit Tutorial' : 'New Tutorial' }}</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <form (ngSubmit)="saveTutorial()">
                  <mat-form-field appearance="outline">
                    <mat-label>Title</mat-label>
                    <input matInput [(ngModel)]="form.title" name="title" required />
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Slug</mat-label>
                    <input matInput [(ngModel)]="form.slug" name="slug" required placeholder="my-tutorial-slug" />
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Category</mat-label>
                    <mat-select [(ngModel)]="form.category" name="category">
                      <mat-option value="getting-started">Getting Started</mat-option>
                      <mat-option value="fine-tuning">Fine-Tuning</mat-option>
                      <mat-option value="inference">Inference</mat-option>
                      <mat-option value="hardware">Hardware</mat-option>
                      <mat-option value="privacy">Privacy & Security</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Difficulty</mat-label>
                    <mat-select [(ngModel)]="form.difficulty" name="difficulty">
                      <mat-option value="beginner">Beginner</mat-option>
                      <mat-option value="intermediate">Intermediate</mat-option>
                      <mat-option value="advanced">Advanced</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Summary</mat-label>
                    <textarea matInput rows="3" [(ngModel)]="form.summary" name="summary"></textarea>
                  </mat-form-field>

                  <mat-form-field appearance="outline">
                    <mat-label>Content (Markdown)</mat-label>
                    <textarea matInput rows="12" [(ngModel)]="form.content" name="content"></textarea>
                  </mat-form-field>

                  <div class="checkbox-row">
                    <mat-checkbox [(ngModel)]="form.published" name="published">
                      Published
                    </mat-checkbox>
                  </div>

                  <div class="form-actions">
                    <button mat-raised-button color="primary" type="submit">Save</button>
                    <button mat-button type="button" (click)="resetForm()">Cancel</button>
                  </div>
                </form>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [
    `
      .admin-shell { padding: 24px; }
      .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
      .tab-content { padding: 16px 0; }
      .actions-bar { display: flex; gap: 12px; margin-bottom: 16px; align-items: center; }
      .search-input { flex: 1; padding: 8px 12px; border-radius: var(--ai-radius-sm); border: var(--ai-border); }
      .tutorials-table { width: 100%; }
      .status-pill { padding: 2px 8px; border-radius: 12px; font-size: 12px; background: var(--ai-surface); }
      .status-pill.active { background: #d4edda; color: #155724; }
      .editor-tab mat-form-field { width: 100%; margin-bottom: 12px; }
      .checkbox-row { margin: 12px 0; }
      .form-actions { display: flex; gap: 8px; }
    `,
  ],
})
export class AdminTutorialsComponent implements OnInit {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  tutorials = signal<any[]>([]);
  searchQuery = '';
  editingId = signal<string | null>(null);

  form = {
    title: '',
    slug: '',
    category: 'getting-started',
    difficulty: 'beginner',
    summary: '',
    content: '',
    published: false,
  };

  displayedColumns = ['title', 'category', 'difficulty', 'status', 'actions'];

  filteredTutorials = () => {
    const q = this.searchQuery.toLowerCase();
    return this.tutorials().filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  };

  ngOnInit(): void {
    this.loadTutorials();
  }

  loadTutorials(): void {
    this.http
      .get<ApiResponse<any[]>>('/api/admin/tutorials')
      .subscribe({
        next: (res) => {
          if (res.data) this.tutorials.set(res.data);
        },
        error: () => {
          // Seed data for now — backend not connected yet
          this.tutorials.set([
            { id: '1', title: 'Getting Started with Local LLMs', category: 'Getting Started', difficulty: 'Beginner', published: true },
            { id: '2', title: 'Fine-Tuning with LoRA', category: 'Fine-Tuning', difficulty: 'Advanced', published: true },
            { id: '3', title: 'VRAM Optimization Guide', category: 'Hardware', difficulty: 'Intermediate', published: false },
          ]);
        },
      });
  }

  startNew(): void {
    this.resetForm();
  }

  editTutorial(t: any): void {
    this.editingId.set(t.id);
    this.form = {
      title: t.title,
      slug: t.title.toLowerCase().replace(/\s+/g, '-'),
      category: t.category.toLowerCase().replace(/\s+/g, '-'),
      difficulty: t.difficulty.toLowerCase(),
      summary: t.summary || '',
      content: t.content || '',
      published: t.published,
    };
  }

  saveTutorial(): void {
    this.snackBar.open('Tutorial saved (stub — backend not connected).', 'OK', {
      duration: 3000,
    });
    this.resetForm();
  }

  deleteTutorial(t: any): void {
    this.tutorials.set(this.tutorials().filter((x) => x.id !== t.id));
    this.snackBar.open(`Deleted "${t.title}"`, 'OK', { duration: 2000 });
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form = {
      title: '',
      slug: '',
      category: 'getting-started',
      difficulty: 'beginner',
      summary: '',
      content: '',
      published: false,
    };
  }
}
