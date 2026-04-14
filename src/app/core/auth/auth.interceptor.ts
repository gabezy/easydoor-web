import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { ClientAuthService } from './client-auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const staffAuth = inject(AuthService);
  const clientAuth = inject(ClientAuthService);
  const staffSession = staffAuth.session();
  const clientSession = clientAuth.session();
  const session = staffSession ?? clientSession;
  const authenticatedRequest = session
    ? req.clone({
        setHeaders: {
          Authorization: `${session.tokenType} ${session.accessToken}`,
        },
      })
    : req;

  return next(authenticatedRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || !session?.refreshToken) {
        return throwError(() => error);
      }

      return throwError(() => error);
      //
      // if (staffSession) {
      //   return staffAuth.refreshSession().pipe(
      //     switchMap((nextSession) => {
      //       if (!nextSession) {
      //         return throwError(() => error);
      //       }
      //
      //       return next(
      //         req.clone({
      //           setHeaders: {
      //             Authorization: `${nextSession.tokenType} ${nextSession.accessToken}`,
      //           },
      //         }),
      //       );
      //     }),
      //     catchError((refreshError) => throwError(() => refreshError)),
      //   );
      // }

      // return clientAuth.refreshSession().pipe(
      //   switchMap((nextSession) => {
      //     if (!nextSession) {
      //       return throwError(() => error);
      //     }
      //
      //     return next(
      //       req.clone({
      //         setHeaders: {
      //           Authorization: `${nextSession.tokenType} ${nextSession.accessToken}`,
      //         },
      //       }),
      //     );
      //   }),
      //   catchError((refreshError) => throwError(() => refreshError)),
      // );
    }),
  );
};
