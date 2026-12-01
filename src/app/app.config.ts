import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { EmployeeRepository } from
  './features/employees/domain/repositories/employee.repository';
import { LocalStorageEmployeeRepository } from
  './features/employees/data-access/local-storage-employee.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    {
      provide: EmployeeRepository,
      useExisting: LocalStorageEmployeeRepository,
    },
  ]
};
