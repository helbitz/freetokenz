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
    if (current.find(i => i.id === item.id)) return false;
    this._items.set([...current, item]);
    return true;
  }

  remove(id: string) {
    this._items.set(this._items().filter(i => i.id !== id));
  }

  has(id: string) {
    return this._items().some(i => i.id === id);
  }

  clear() {
    this._items.set([]);
  }
}
