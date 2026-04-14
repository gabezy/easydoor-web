import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ClientAuthService } from './client-auth.service';

export const clientGuard: CanActivateFn = (_, state) => {
  const auth = inject(ClientAuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/cliente/login'], {
    queryParams: { returnUrl: state.url },
  });
};
