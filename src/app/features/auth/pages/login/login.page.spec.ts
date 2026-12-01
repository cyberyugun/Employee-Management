
import { TestBed } from '@angular/core/testing';

import {
  ActivatedRoute,
  provideRouter,
  Router,
} from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { AuthCredentials } from
  '../../../../core/auth/auth.models';

import { AuthService } from
  '../../../../core/auth/auth.service';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let fixture: ReturnType<
    typeof TestBed.createComponent<LoginPage>
  >;

  let component: LoginPage;

  let router: Router;

  let loginCalls: AuthCredentials[];

  let authenticatedResult: boolean;

  let returnUrl: string | null;

  beforeEach(async () => {
    loginCalls = [];

    authenticatedResult = false;

    returnUrl = null;

    const authServiceMock = {
      login: (credentials: AuthCredentials): boolean => {
        loginCalls.push(credentials);

        return authenticatedResult;
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        LoginPage,
      ],

      providers: [
        provideRouter([]),

        {
          provide: AuthService,
          useValue: authServiceMock,
        },

        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: (key: string) =>
                  key === 'returnUrl' ? returnUrl : null,
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);

    component = fixture.componentInstance;

    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);

    fixture.detectChanges();
  });

  it('should create the login page', () => {
    expect(component).toBeTruthy();
  });

  it('should mark required fields as touched when submitted empty', () => {
    component.onSubmit();

    expect(
      component.loginForm.controls.username.touched,
    ).toBe(true);

    expect(
      component.loginForm.controls.password.touched,
    ).toBe(true);

    expect(loginCalls).toHaveLength(0);
  });

  it('should display an error for invalid credentials', () => {
    component.loginForm.setValue({
      username: 'admin',
      password: 'WrongPass123!',
    });

    authenticatedResult = false;

    component.onSubmit();

    expect(component.errorMessage()).toBe(
      'Username atau password tidak sesuai.',
    );

    expect(loginCalls).toHaveLength(1);
  });

  it('should navigate to employees after successful login', () => {
    authenticatedResult = true;

    component.loginForm.setValue({
      username: 'admin',
      password: 'Admin123!',
    });

    component.onSubmit();

    expect(loginCalls).toHaveLength(1);

    expect(router.navigateByUrl).toHaveBeenCalledWith(
      '/employees',
    );
  });

  it('should preserve a valid internal return URL', () => {
    authenticatedResult = true;

    returnUrl = '/employees?page=2';

    component.loginForm.setValue({
      username: 'admin',
      password: 'Admin123!',
    });

    component.onSubmit();

    expect(router.navigateByUrl).toHaveBeenCalledWith(
      '/employees?page=2',
    );
  });

  it('should reject an external return URL', () => {
    authenticatedResult = true;

    returnUrl = 'https://example.com';

    component.loginForm.setValue({
      username: 'admin',
      password: 'Admin123!',
    });

    component.onSubmit();

    expect(router.navigateByUrl).toHaveBeenCalledWith(
      '/employees',
    );
  });

  it('should toggle password visibility', () => {
    expect(component.showPassword()).toBe(false);

    component.togglePasswordVisibility();

    expect(component.showPassword()).toBe(true);

    component.togglePasswordVisibility();

    expect(component.showPassword()).toBe(false);
  });

  it('should clear authentication error when form changes', () => {
    component.errorMessage.set('Invalid credentials');

    component.clearError();

    expect(component.errorMessage()).toBe('');
  });
});
