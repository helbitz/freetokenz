import { HttpInterceptorFn } from '@angular/common/http';

/// <summary>
/// Sends the HttpOnly session cookie on every API request. The fetch-based
/// HttpClient defaults to credentials: "same-origin", which would silently
/// drop the cookie on the dev cross-port pair (localhost:4200 → :5000).
/// </summary>
export const credentialsInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ withCredentials: true }));
