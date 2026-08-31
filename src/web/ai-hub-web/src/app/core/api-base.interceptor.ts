import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';

/// <summary>
/// Prepends the .NET API base URL to relative requests (Phase 0.8 NSwag client
/// will use this same base). Keeps Angular decoupled from absolute URLs.
/// </summary>
export const apiBaseInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.startsWith('http') || req.url.startsWith('assets')) {
    return next(req);
  }
  const apiReq = req.clone({ url: `${environment.apiBase}${req.url}` });
  return next(apiReq);
};
