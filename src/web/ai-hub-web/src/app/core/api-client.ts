import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../shared/models/api-response';

/// <summary>
/// Typed API client. Phase 0.8 will replace raw HttpClient calls with the
/// NSwag-generated client, but this wrapper already models the ApiResponse<T>
/// envelope so the swap is mechanical (just change the call sites).
/// </summary>
@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);

  get<T>(url: string): Observable<T | null> {
    return this.http
      .get<ApiResponse<T>>(url)
      .pipe(map(res => (res.success ? res.data ?? null : null)));
  }

  getList<T>(url: string): Observable<T[]> {
    return this.http
      .get<ApiResponse<T[]>>(url)
      .pipe(map(res => (res.success && res.data ? res.data : [])));
  }
}
