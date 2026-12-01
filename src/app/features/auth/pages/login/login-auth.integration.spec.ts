
import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import {
  provideRouter,
  Router,
} from '@angular/router';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  AUTH_SESSION_DURATION_MS,
  AUTH_SESSION_STORAGE_KEY,
  AUTH_SESSION_VERSION,
  DEMO_AUTH_CREDENTIALS,
} from '../../../../core/auth/auth.constants';

import { AuthService } from
  '../../../../core/auth/auth.service';

import { LoginPage } from './login.page';

describe('Login Authentication Integration', () => {
  let fixture: ComponentFixture<LoginPage>;

  let component: LoginPage;

  let authService: AuthService;

  let router: Router;

  let storage: Storage;

  beforeEach(async () => {
    storage = window.sessionStorage;

    storage.removeItem(AUTH_SESSION_STORAGE_KEY);

    await TestBed.configureTestingModule({
      imports: [
        LoginPage,
      ],

      providers: [
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);

    component = fixture.componentInstance;

    authService = TestBed.inject(AuthService);

    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);

    fixture.detectChanges();
  });

  afterEach(() => {
    authService?.logout();

    storage?.removeItem(AUTH_SESSION_STORAGE_KEY);
  });

  it('should authenticate and create a versioned session through the login form', () => {
    component.loginForm.setValue({
      username: DEMO_AUTH_CREDENTIALS.username,
      password: DEMO_AUTH_CREDENTIALS.password,
    });

    component.onSubmit();

    expect(authService.isAuthenticated()).toBe(true);

    expect(authService.currentUser()).not.toBeNull();

    const rawSession = storage.getItem(
      AUTH_SESSION_STORAGE_KEY,
    );

    expect(rawSession).not.toBeNull();

    const session = JSON.parse(rawSession!);

    expect(session.version).toBe(AUTH_SESSION_VERSION);

    expect(session.expiresAt).toBeGreaterThan(Date.now());

    expect(session.expiresAt).toBeLessThanOrEqual(
      Date.now() + AUTH_SESSION_DURATION_MS,
    );

    expect(router.navigateByUrl).toHaveBeenCalledWith(
      '/employees',
    );

    expect(component.errorMessage()).toBe('');
  });

  it('should reject invalid credentials without creating a session', () => {
    component.loginForm.setValue({
      username: DEMO_AUTH_CREDENTIALS.username,
      password: 'WrongPassword123!',
    });

    component.onSubmit();

    expect(authService.isAuthenticated()).toBe(false);

    expect(authService.currentUser()).toBeNull();

    expect(
      storage.getItem(AUTH_SESSION_STORAGE_KEY),
    ).toBeNull();

    expect(router.navigateByUrl).not.toHaveBeenCalled();

    expect(component.errorMessage()).toBe(
      'Username atau password tidak sesuai.',
    );
  });
});
