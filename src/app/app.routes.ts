
import { Routes } from '@angular/router';

import {
  authGuard,
  guestGuard,
} from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/pages/login/login.page')
        .then(module => module.LoginPage),
  },
  {
    path: 'employees',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/employees/pages/employee-list/employee-list.page')
        .then(module => module.EmployeeListPage),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'employees',
  },
  {
    path: '**',
    redirectTo: 'employees',
  },
];
