import { Injectable, inject, TransferState, makeStateKey, PLATFORM_ID } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TransferStateService {
  private readonly transferState = inject(TransferState);
  private readonly platformId = inject(PLATFORM_ID);

  set(key: string, value: unknown): void {
    const stateKey = makeStateKey(key);
    this.transferState.set(stateKey, value);
  }

  get<T>(key: string): T | null {
    const stateKey = makeStateKey(key);
    const result = this.transferState.get(stateKey, undefined);
    return result !== undefined ? (result as T) : null;
  }

  isServer(): boolean {
    return this.platformId === 'server';
  }
}
