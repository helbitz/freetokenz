import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'ai-register',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
  ],
  template: `
    <div class="auth-shell">
      <mat-card class="auth-card">
        <mat-card-header>
          <mat-card-title>Create an account</mat-card-title>
          <mat-card-subtitle>Get personalized alerts and save your comparisons</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline">
              <mat-label>Display name</mat-label>
              <input matInput type="text" [(ngModel)]="displayName" name="displayName" required placeholder="AI enthusiast" />
              <mat-icon matPrefix>person</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput type="email" [(ngModel)]="email" name="email" required placeholder="you@example.com" />
              <mat-icon matPrefix>email</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Password</mat-label>
              <input matInput type="password" [(ngModel)]="password" name="password" required minlength="8" />
              <mat-icon matPrefix>lock</mat-icon>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" [disabled]="loading">
              {{ loading ? 'Creating account…' : 'Register' }}
            </button>
            <p *ngIf="error" class="auth-error">{{ error }}</p>
          </form>

          <div class="auth-links">
            <a routerLink="/auth/login">Already have an account? Sign in</a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .auth-shell {
        display: flex;
        justify-content: center;
        padding: 48px 16px;
      }
      .auth-card {
        max-width: 400px;
        width: 100%;
      }
      mat-card-header {
        margin-bottom: 16px;
      }
      mat-form-field {
        width: 100%;
        margin-bottom: 12px;
      }
      button {
        width: 100%;
        margin-top: 8px;
      }
      .auth-links {
        margin-top: 16px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 14px;
      }
      .auth-links a {
        color: var(--ai-accent);
        text-decoration: none;
      }
      .auth-error {
        color: var(--ai-error);
        margin-top: 8px;
        font-size: 14px;
      }
    `,
  ],
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  displayName = '';
  email = '';
  password = '';
  loading = false;
  error = '';

  async onSubmit() {
    if (this.loading || !this.email || !this.password) return;
    this.loading = true;
    this.error = '';
    try {
      await this.auth.register(this.email, this.password, this.displayName || undefined);
      this.snackBar.open('Account created — welcome!', 'OK', { duration: 2000 });
      await this.router.navigate(['/']);
    } catch (err: any) {
      // 400 carries the server's validation message (bad email / weak password / taken).
      this.error =
        err?.status === 400 ? (err?.error?.message ?? 'Could not create the account.') :
        'Registration failed — API unreachable.';
    } finally {
      this.loading = false;
    }
  }
}
