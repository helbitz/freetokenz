import { Injectable, signal } from '@angular/core';

/**
 * Canonical URL and meta tag management per §48.
 *
 * Manages:
 *   - Canonical URL for the current page (prevents duplicate content penalties)
 *   - Meta description, title, OG tags
 *
 * This is a simplified implementation — the full §48 spec calls for per-page
 * meta tags (unique title, meta description, structured data, canonical URL,
 * updated date). The actual meta values should come from the backend API or
 * from the page's own data.
 */
@Injectable({ providedIn: 'root' })
export class CanonicalMetaService {
  private readonly title = signal<string>('');
  private readonly description = signal<string>('');
  private readonly canonicalUrl = signal<string>('');
  private readonly ogImage = signal<string>('');
  private readonly updatedDate = signal<string>('');

  /** Set meta for the current page */
  setMeta(opts: {
    title: string;
    description?: string;
    canonicalUrl?: string;
    ogImage?: string;
    updatedDate?: string;
  }): void {
    this.title.set(opts.title);
    if (opts.description) this.description.set(opts.description);
    if (opts.canonicalUrl) this.canonicalUrl.set(opts.canonicalUrl);
    if (opts.ogImage) this.ogImage.set(opts.ogImage);
    if (opts.updatedDate) this.updatedDate.set(opts.updatedDate);
  }

  /** Get current canonical URL */
  getCanonicalUrl(): string {
    return this.canonicalUrl();
  }

  /** Get current meta title */
  getTitle(): string {
    return this.title();
  }

  /** Apply meta tags to the document (call after setMeta) */
  apply(): void {
    const existing = document.querySelector('meta[name="description"]');
    if (existing) existing.setAttribute('content', this.description());
    else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = this.description();
      document.head.appendChild(meta);
    }

    const existingOg = document.querySelector('meta[property="og:description"]');
    if (existingOg) existingOg.setAttribute('content', this.description());
    else {
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:description');
      meta.content = this.description();
      document.head.appendChild(meta);
    }

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', this.canonicalUrl());
    else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = this.canonicalUrl();
      document.head.appendChild(link);
    }

    const titleEl = document.querySelector('title');
    if (titleEl) titleEl.textContent = this.title();
    else {
      const title = document.createElement('title');
      title.textContent = this.title();
      document.head.appendChild(title);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', this.title());
    else {
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:title');
      meta.content = this.title();
      document.head.appendChild(meta);
    }

    if (this.ogImage()) {
      const ogImage = document.querySelector('meta[property="og:image"]');
      if (ogImage) ogImage.setAttribute('content', this.ogImage());
      else {
        const meta = document.createElement('meta');
        meta.setAttribute('property', 'og:image');
        meta.content = this.ogImage();
        document.head.appendChild(meta);
      }
    }
  }
}
