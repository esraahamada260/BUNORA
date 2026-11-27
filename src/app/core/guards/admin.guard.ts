import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdmin = await authService.isAdmin();

  if (isAdmin) {
    return true;
  }

  return router.createUrlTree(['/admin/login']);
};
