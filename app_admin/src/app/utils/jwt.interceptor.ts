import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthenticationService } from '../services/authentication.service';

export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  // Never attach credentials to external servers or to public endpoints.
  if (!/^\/api\/trips(?:\/|$)/.test(request.url) || !['POST', 'PUT', 'DELETE'].includes(request.method)) {
    return next(request);
  }
  const auth = inject(AuthenticationService);
  const router = inject(Router);
  const outgoing = auth.isLoggedIn() ?
    request.clone({ setHeaders: { Authorization: 'Bearer ' + auth.getToken() } }) : request;

  return next(outgoing).pipe(catchError(error => {
    if (error.status === 401) {
      auth.logout();
      void router.navigate(['/login']);
    }
    return throwError(() => error);
  }));
};
