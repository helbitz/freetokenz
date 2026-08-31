import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusBadge } from './components/status-badge.component';
import { FreshnessBadge } from './components/freshness-badge.component';
import { VerificationBadge } from './components/verification-badge.component';

/**
 * SharedModule — presentational components used across all lazy-loaded feature
 * modules (Phase 0.6). Exports the §73 component set (badges, cards) so each
 * section module imports only this.
 */
@NgModule({
  imports: [CommonModule, StatusBadge, FreshnessBadge, VerificationBadge],
  exports: [CommonModule, StatusBadge, FreshnessBadge, VerificationBadge]
})
export class SharedModule {}
