import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { isDevMode } from '@angular/core';
import { catchError, throwError } from 'rxjs';

/// <summary>
/// Surfaces API errors uniformly. Real errors are logged; the ApiResponse<T>
/// error envelope (from .NET) flows through to components via the data shape.
/// </summary>
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Let components handle business errors; only log unexpected failures.
      if (isDevMode()) {
        console.error(`[API ${req.url}] ${error.status}: ${error.message}`);
      }
      return throwError(() => error);
    })
  );
};
