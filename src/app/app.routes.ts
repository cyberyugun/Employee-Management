import { Routes } from '@angular/router';

import {
  authGuard,
  guestGuard,
} from './core/auth/auth.guard';
import { MainLayoutPage } from './core/layout/main-layout/main-layout.page';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/pages/login/login.page')
        .then(module => module.LoginPage),
  },
  {
    path: '',
    component: MainLayoutPage,
    canActivate: [authGuard],
    children: [
      {
        path: 'employees/new',
        loadComponent: () =>
          import('./features/employees/pages/employee-add/employee-add.page')
            .then(module => module.EmployeeAddPage),
      },
      {
        path: 'employees/:id',
        loadComponent: () =>
          import('./features/employees/pages/employee-detail/employee-detail.page')
            .then(module => module.EmployeeDetailPage),
      },
      {
        path: 'employees',
        pathMatch: 'full',
        loadComponent: () =>
          import('./features/employees/pages/employee-list/employee-list.page')
            .then(module => module.EmployeeListPage),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'employees',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'employees',
  },
];
