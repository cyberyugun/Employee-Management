
import { TestBed } from '@angular/core/testing';

import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { AuthService } from './auth.service';

import {
  authGuard,
  guestGuard,
} from './auth.guard';

describe('Authentication Guards', () => {
  let authenticated: boolean;

  let router: Router;

  beforeEach(() => {
    authenticated = false;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => authenticated,
          },
        },
      ],
    });

    router = TestBed.inject(Router);
  });

  it('should allow authenticated users to access protected routes', () => {
    authenticated = true;

    const result = TestBed.runInInjectionContext(
      () => authGuard(
        {} as ActivatedRouteSnapshot,
        {
          url: '/employees',
        } as RouterStateSnapshot,
      ),
    );

    expect(result).toBe(true);
  });

  it('should redirect unauthenticated users to login', () => {
    const result = TestBed.runInInjectionContext(
      () => authGuard(
        {} as ActivatedRouteSnapshot,
        {
          url: '/employees?page=2',
        } as RouterStateSnapshot,
      ),
    );

    expect(result).toBeInstanceOf(UrlTree);

    const urlTree = result as UrlTree;

    expect(
      router.serializeUrl(urlTree),
    ).toContain('/login');

    expect(
      urlTree.queryParams['returnUrl'],
    ).toBe('/employees?page=2');
  });

  it('should allow unauthenticated users to access login', () => {
    const result = TestBed.runInInjectionContext(
      () => guestGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

    expect(result).toBe(true);
  });

  it('should redirect authenticated users away from login', () => {
    authenticated = true;

    const result = TestBed.runInInjectionContext(
      () => guestGuard(
        {} as ActivatedRouteSnapshot,
        {} as RouterStateSnapshot,
      ),
    );

    expect(result).toBeInstanceOf(UrlTree);

    expect(
      router.serializeUrl(result as UrlTree),
    ).toBe('/employees');
  });
});
