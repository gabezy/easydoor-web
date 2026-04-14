import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const staffRoleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (allowedRoles.some((role) => auth.hasRole(role))) {
      return true;
    }

    return router.createUrlTree(['/staff']);
  };
};
