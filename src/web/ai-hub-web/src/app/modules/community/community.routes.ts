import { Routes } from '@angular/router';
import { DiscussionsComponent } from './discussions/discussions.component';
import { BenchmarksComponent } from './benchmarks/benchmarks.component';
import { ReviewsComponent } from './reviews/reviews.component';
import { ShowAndTellComponent } from './show-and-tell/show-and-tell.component';
import { HelpComponent } from './help/help.component';

export const COMMUNITY_ROUTES: Routes = [
  { path: '', redirectTo: 'discussions', pathMatch: 'full' },
  { path: 'discussions', component: DiscussionsComponent, data: { title: 'Discussions', subtitle: 'Community discussions — ask questions, share tips (§29).' } },
  { path: 'benchmarks', component: BenchmarksComponent, data: { title: 'Benchmarks', subtitle: 'Community-submitted benchmarks (§22, §30).' } },
  { path: 'reviews', component: ReviewsComponent, data: { title: 'Reviews', subtitle: 'Honest user reviews (§30).' } },
  { path: 'show-and-tell', component: ShowAndTellComponent, data: { title: 'Show & Tell', subtitle: 'Share what you\'ve built with AI (§30).' } },
  { path: 'help', component: HelpComponent, data: { title: 'Help', subtitle: 'FAQ, troubleshooting, and community support (§29).' } }
];
