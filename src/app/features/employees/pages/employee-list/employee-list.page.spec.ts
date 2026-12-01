
import { TestBed } from '@angular/core/testing';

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
} from '../../../../core/auth/auth.constants';

import { AuthService } from
  '../../../../core/auth/auth.service';

import { EmployeeListPage } from './employee-list.page';

describe('EmployeeListPage', () => {
  let fixture: ReturnType<
    typeof TestBed.createComponent<EmployeeListPage>
  >;

  let component: EmployeeListPage;

  let authService: AuthService;

  let router: Router;

  let storage: Storage;

  beforeEach(async () => {
    storage = window.sessionStorage;

    storage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({
        version: AUTH_SESSION_VERSION,
        expiresAt: Date.now() + AUTH_SESSION_DURATION_MS,
      }),
    );

    await TestBed.configureTestingModule({
      imports: [
        EmployeeListPage,
      ],

      providers: [
        provideRouter([]),
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService);

    router = TestBed.inject(Router);

    vi.spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);

    fixture = TestBed.createComponent(EmployeeListPage);

    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  afterEach(() => {
    authService.logout();

    storage.removeItem(AUTH_SESSION_STORAGE_KEY);
  });

  it('should create the employee list page', () => {
    expect(component).toBeTruthy();
  });

  it('should display the authenticated user', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain(
      'System Administrator',
    );

    expect(compiled.textContent).toContain(
      'Administrator',
    );
  });

  it('should open the logout confirmation dialog', () => {
    component.requestLogout();

    fixture.detectChanges();

    const dialog = (
      fixture.nativeElement as HTMLElement
    ).querySelector('[role="dialog"]');

    expect(dialog).not.toBeNull();

    expect(authService.isAuthenticated()).toBe(true);
  });

  it('should close the confirmation dialog when cancelled', () => {
    component.requestLogout();

    component.cancelLogout();

    fixture.detectChanges();

    const dialog = (
      fixture.nativeElement as HTMLElement
    ).querySelector('[role="dialog"]');

    expect(dialog).toBeNull();

    expect(authService.isAuthenticated()).toBe(true);
  });

  it('should clear the session and redirect after confirmed logout', async () => {
    component.requestLogout();

    component.confirmLogout();

    fixture.detectChanges();

    await fixture.whenStable();

    expect(authService.isAuthenticated()).toBe(false);

    expect(authService.currentUser()).toBeNull();

    expect(
      storage.getItem(AUTH_SESSION_STORAGE_KEY),
    ).toBeNull();

    expect(router.navigateByUrl).toHaveBeenCalledWith(
      '/login',
    );
  });
});
