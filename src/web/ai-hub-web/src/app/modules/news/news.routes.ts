import { Routes } from '@angular/router';
import { NewsList } from './news-list.component';
import { NewsDetail } from './news-detail.component';

export const NEWS_ROUTES: Routes = [
  { path: '', component: NewsList },
  { path: ':slug', component: NewsDetail }
];