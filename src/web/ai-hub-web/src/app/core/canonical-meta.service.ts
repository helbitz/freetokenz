import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CanonicalMetaService {
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly router = inject(Router);

  private readonly baseUrl = 'https://freetokenz.dev';

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.updateCanonical(event.urlAfterRedirects);
      });
  }

  updateCanonical(url: string, title?: string, description?: string): void {
    const fullUrl = `${this.baseUrl}${url.startsWith('/') ? url : '/' + url}`;

    this.setMeta('property', 'canonical', fullUrl);
    this.setMeta('property', 'og:url', fullUrl);
    this.setMeta('property', 'og:type', 'website');
    if (title) {
      this.title.setTitle(title);
      this.setMeta('property', 'og:title', title);
      this.setMeta('name', 'twitter:title', title);
    }
    if (description) {
      this.setMeta('name', 'description', description);
      this.setMeta('property', 'og:description', description);
      this.setMeta('name', 'twitter:description', description);
    }
  }

  updateDescription(description: string): void {
    this.setMeta('name', 'description', description);
    this.setMeta('property', 'og:description', description);
    this.setMeta('name', 'twitter:description', description);
  }

  private setMeta(attribute: string, name: string, content: string): void {
    const tag = this.meta.getTag(`${attribute}="${name}"`);
    if (tag) {
      (tag as any).attributes['content'] = content;
    } else {
      this.meta.addTag({ [attribute === 'property' ? 'property' : 'name']: name, content });
    }
  }
}
