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
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../../../shared/models/api-response';

@Component({
  selector: 'ai-hardware-profiles',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule, MatSelectModule],
  template: `
    <div class="profiles-shell">
      <h2>My Hardware Profiles</h2>
      <p class="subtitle">Configure your PC to see "Excellent fit / Good fit / No" on model pages (§32).</p>

      <div class="actions-bar">
        <button mat-raised-button color="primary" (click)="startNew()">
          <mat-icon>add</mat-icon> New Profile
        </button>
      </div>

      @if (showForm()) {
        <mat-card class="form-card">
          <mat-card-header>
            <mat-card-title>{{ editingId() ? 'Edit Profile' : 'New Profile' }}</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="form-grid">
              <mat-form-field appearance="outline">
                <mat-label>Profile name</mat-label>
                <input matInput [(ngModel)]="form.name" required />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>GPU</mat-label>
                <input matInput [(ngModel)]="form.gpuText" placeholder="e.g. RTX 3090" />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>VRAM (GB)</mat-label>
                <input matInput type="number" [(ngModel)]="form.vramGb" />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>RAM (GB)</mat-label>
                <input matInput type="number" [(ngModel)]="form.ramGb" />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>CPU</mat-label>
                <input matInput [(ngModel)]="form.cpuText" placeholder="e.g. Ryzen 9 7950X" />
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>OS</mat-label>
                <input matInput [(ngModel)]="form.os" placeholder="e.g. Ubuntu 24.04" />
              </mat-form-field>
            </div>
            <div class="form-actions">
              <button mat-raised-button color="primary" (click)="saveProfile()">Save</button>
              <button mat-button (click)="cancelForm()">Cancel</button>
            </div>
          </mat-card-content>
        </mat-card>
      }

      <div class="profiles-grid">
        @for (p of profiles(); track p.id) {
          <mat-card class="profile-card">
            <mat-card-header>
              <mat-card-title>{{ p.name }}</mat-card-title>
              <mat-card-subtitle>{{ p.gpuText }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content>
              <div class="profile-specs">
                <span class="spec"><mat-icon>memory</mat-icon> {{ p.vramGb ?? '?' }} GB VRAM</span>
                <span class="spec"><mat-icon>speed</mat-icon> {{ p.ramGb ?? '?' }} GB RAM</span>
                <span class="spec">{{ p.os }}</span>
              </div>
            </mat-card-content>
            <mat-card-actions>
              <button mat-icon-button color="primary" (click)="editProfile(p)" aria-label="Edit">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteProfile(p)" aria-label="Delete">
                <mat-icon>delete</mat-icon>
              </button>
            </mat-card-actions>
          </mat-card>
        } @empty {
          <mat-card>
            <mat-card-content>
              <p class="empty-state">No hardware profiles yet. Create one to see fit ratings on model pages.</p>
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .profiles-shell { padding: 24px; max-width: 900px; margin: 0 auto; }
      .subtitle { color: var(--ai-text-muted); margin-bottom: 16px; }
      .actions-bar { margin-bottom: 16px; }
      .form-card { margin-bottom: 16px; }
      .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .form-grid mat-form-field { margin-bottom: 8px; }
      .form-actions { display: flex; gap: 8px; margin-top: 8px; }
      .profiles-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
      .profile-card mat-card-header { margin-bottom: 8px; }
      .profile-specs { display: flex; gap: 16px; font-size: 14px; color: var(--ai-text-muted); }
      .profile-specs .spec { display: flex; align-items: center; gap: 4px; }
      .empty-state { color: var(--ai-text-muted); text-align: center; padding: 24px; }
    `,
  ],
})
export class HardwareProfilesComponent implements OnInit {
  public http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  profiles = signal<any[]>([]);
  showForm = signal(false);
  editingId = signal<string | null>(null);

  form = { name: '', gpuText: '', vramGb: 0, ramGb: 0, cpuText: '', os: '' };

  ngOnInit(): void { this.loadProfiles(); }

  loadProfiles(): void {
    // Session-keyed endpoint — the server derives the user from the auth cookie.
    this.http.get<ApiResponse<any[]>>(`/api/hardware/profiles`).subscribe({
      next: (res) => { if (res.data) this.profiles.set(res.data); },
      error: () => this.profiles.set([]),
    });
  }

  startNew(): void {
    this.editingId.set(null);
    this.form = { name: '', gpuText: '', vramGb: 0, ramGb: 0, cpuText: '', os: '' };
    this.showForm.set(true);
  }

  editProfile(p: any): void {
    this.editingId.set(p.id.toString());
    this.form = { name: p.name, gpuText: p.gpuText, vramGb: p.vramGb ?? 0, ramGb: p.ramGb ?? 0, cpuText: p.cpuText, os: p.os };
    this.showForm.set(true);
  }

  saveProfile(): void {
    if (!this.form.name) return;
    if (this.editingId()) {
      // Update would need a PUT endpoint — for now, snackbar
      this.snackBar.open('Profile update not yet connected to backend.', 'OK', { duration: 2000 });
    } else {
      this.http.post<ApiResponse<any>>(`/api/hardware/profiles`, this.form).subscribe({
        next: (res) => { if (res.data) this.profiles.set([...this.profiles(), res.data]); },
        error: () => this.snackBar.open('Could not save profile — are you signed in?', 'OK', { duration: 3000 }),
      });
    }
    this.cancelForm();
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
    this.form = { name: '', gpuText: '', vramGb: 0, ramGb: 0, cpuText: '', os: '' };
  }

  deleteProfile(p: any): void {
    this.http.delete(`/api/hardware/profiles/${p.id}`).subscribe({
      next: () => { this.profiles.set(this.profiles().filter(x => x.id !== p.id)); this.snackBar.open(`Deleted "${p.name}"`, 'OK', { duration: 2000 }); },
      error: () => this.snackBar.open('Could not delete profile.', 'OK', { duration: 3000 }),
    });
  }
}
