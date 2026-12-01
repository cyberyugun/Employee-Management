
import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router,
} from '@angular/router';

import { AuthService } from './auth.service';

/**
 * Protects routes that require authentication.
 *
 * Unauthenticated users are redirected to login.
 * The original destination is preserved.
 */
export const authGuard: CanActivateFn = (
  _route,
  state,
) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(
    ['/login'],
    {
      queryParams: {
        returnUrl: state.url,
      },
    },
  );
};

/**
 * Prevents authenticated users from accessing
 * guest-only routes such as login.
 */
export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return router.createUrlTree(['/employees']);
  }

  return true;
};
