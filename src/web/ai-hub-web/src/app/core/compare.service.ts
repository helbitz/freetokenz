import { Injectable, signal } from '@angular/core';

export interface CompareItem {
  id: string;
  type: 'model' | 'provider';
  name: string;
  slug: string;
}

@Injectable({ providedIn: 'root' })
export class CompareService {
  private _items = signal<CompareItem[]>([]);
  readonly items = this._items.asReadonly();

  get count() { return this._items().length; }

  add(item: CompareItem) {
    const current = this._items();
    if (current.length >= 5) return false;
    if (current.find(i => i.slug === item.slug)) return false;
    this._items.set([...current, item]);
    return true;
  }

  toggle(slug: string) {
    const current = this._items();
    const existing = current.find(i => i.slug === slug);
    if (existing) {
      this._items.set(current.filter(i => i.slug !== slug));
    } else {
      // Infer type from slug patterns — simple heuristic
      const type: 'model' | 'provider' = slug.startsWith('gpt-') || slug.startsWith('claude-') || slug.startsWith('gemini-') || slug.startsWith('llama-') || slug.startsWith('deepseek-') || slug.startsWith('qwen-') || slug.startsWith('mistral-')
        ? 'model' : 'provider';
      this._items.set([...current, { id: slug, type, name: slug, slug }]);
    }
  }

  selected() {
    return this._items().map(i => i.slug);
  }

  clear() {
    this._items.set([]);
  }

  has(id: string) {
    return this._items().some(i => i.slug === id);
  }
}
