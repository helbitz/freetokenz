import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class PageTitleService {
  private readonly title = inject(Title);
  private readonly defaultTitle = 'AI Hub';

  setTitle(title: string) {
    this.title.setTitle(title + (title === this.defaultTitle ? '' : ' — AI Hub'));
  }

  reset() {
    this.title.setTitle(this.defaultTitle);
  }
}
