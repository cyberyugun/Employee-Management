
import { TestBed } from '@angular/core/testing';

import {
  provideRouter,
  Router,
} from '@angular/router';

import { RouterTestingHarness } from
  '@angular/router/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { routes } from '../../app.routes';

import {
  AUTH_SESSION_DURATION_MS,
  AUTH_SESSION_STORAGE_KEY,
  AUTH_SESSION_VERSION,
  DEMO_AUTH_CREDENTIALS,
} from './auth.constants';

import { AuthService } from './auth.service';

import { LoginPage } from
  '../../features/auth/pages/login/login.page';

import { MainLayoutPage } from
  '../layout/main-layout/main-layout.page';

  import { EmployeeRepository } from
  '../../features/employees/domain/repositories/employee.repository';

import type {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../../features/employees/domain/models/employee.model';

const employeeRepositoryMock = {
  findAll: async (): Promise<Employee[]> => [],

  findById: async (
    _id: string,
  ): Promise<Employee | null> => null,

  create: async (
    input: CreateEmployeeInput,
  ): Promise<Employee> => ({
    ...input,
    id: 'test-employee',
  }),

  update: async (
    _input: UpdateEmployeeInput,
  ): Promise<Employee | null> => null,

  delete: async (
    _id: string,
  ): Promise<boolean> => false,
};

describe('Authentication Routing Integration', () => {
  let storage: Storage;

  let authService: AuthService | undefined;

  let router: Router;

  beforeEach(async () => {
    storage = window.sessionStorage;

    storage.removeItem(AUTH_SESSION_STORAGE_KEY);

    authService = undefined;

    
  await TestBed.configureTestingModule({
    providers: [
      provideRouter(routes),

      {
        provide: EmployeeRepository,
        useValue: employeeRepositoryMock,
      },
    ],
  }).compileComponents();

    router = TestBed.inject(Router);
  });

  afterEach(() => {
    authService?.logout();

    storage?.removeItem(AUTH_SESSION_STORAGE_KEY);
  });

  /**
   * Scenario 1:
   * Unauthenticated users cannot access employees.
   */
  it('should redirect unauthenticated users to login', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/employees',
      LoginPage,
    );

    expect(router.url.startsWith('/login')).toBe(true);
  });

  /**
   * Scenario 2:
   * The original destination must be preserved.
   */
  it('should preserve the original return URL', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/employees',
      LoginPage,
    );

    const parsedUrl = router.parseUrl(router.url);

    expect(
      parsedUrl.queryParams['returnUrl'],
    ).toBe('/employees');
  });

  /**
   * Scenario 3:
   * Authenticated users should not access login.
   */
  it('should redirect authenticated users from login to employees', async () => {
    authService = TestBed.inject(AuthService);

    expect(
      authService.login(DEMO_AUTH_CREDENTIALS),
    ).toBe(true);

    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/login',
      MainLayoutPage,
    );

    expect(router.url).toBe('/employees');
  });

  /**
   * Scenario 4:
   * Valid authenticated users can access employees.
   */
  it('should allow authenticated users to access employees', async () => {
    authService = TestBed.inject(AuthService);

    expect(
      authService.login(DEMO_AUTH_CREDENTIALS),
    ).toBe(true);

    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/employees',
      MainLayoutPage,
    );

    expect(router.url).toBe('/employees');

    expect(authService.isAuthenticated()).toBe(true);
  });

  /**
   * Scenario 5:
   * Expired sessions must not grant access.
   */
  it('should reject expired sessions when accessing protected routes', async () => {
    storage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({
        version: AUTH_SESSION_VERSION,
        expiresAt: Date.now() - 1000,
      }),
    );

    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/employees',
      LoginPage,
    );

    authService = TestBed.inject(AuthService);

    expect(router.url.startsWith('/login')).toBe(true);

    expect(authService.isAuthenticated()).toBe(false);

    expect(
      storage.getItem(AUTH_SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  /**
   * Scenario 6:
   * Valid persisted sessions should be restored.
   */
  it('should restore valid sessions and allow protected routes', async () => {
    storage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({
        version: AUTH_SESSION_VERSION,
        expiresAt: Date.now() + AUTH_SESSION_DURATION_MS,
      }),
    );

    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(
      '/employees',
      MainLayoutPage,
    );

    authService = TestBed.inject(AuthService);

    expect(router.url).toBe('/employees');

    expect(authService.isAuthenticated()).toBe(true);

    expect(authService.currentUser()).not.toBeNull();
  });
});
