import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { ThemeService } from '../core/theme.service';

/**
 * Homepage — §6. Hero with primary actions, search box, live snapshot,
 * featured free AI, recently changed, popular models, local AI spotlight, news.
 * Live numbers are wired to the API in Phase 1; placeholders for now.
 */
@Component({
  selector: 'ai-home',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  private readonly router = inject(Router);
  readonly examples = [
    'Best free coding model',
    'Can I run a 70B model?',
    'Free API with 1M tokens',
    'Best model for agents'
  ];

  query = '';

  search() {
    const q = this.query.trim();
    if (q) this.router.navigate(['/discover'], { queryParams: { q } });
  }

  go(route: string) {
    this.router.navigate([route]);
  }
}
