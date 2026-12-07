import { Routes } from '@angular/router';
import { AdminTutorialsComponent } from './tutorials/admin-tutorials.component';
import { IngestionDashboardComponent } from './ingestion/ingestion-dashboard.component';

export const adminRoutes: Routes = [
  { path: '', redirectTo: 'tutorials', pathMatch: 'full' },
  { path: 'tutorials', component: AdminTutorialsComponent, data: { title: 'Admin — Tutorials' } },
  { path: 'ingestion', component: IngestionDashboardComponent, data: { title: 'Admin — Ingestion Pipeline' } },
];
