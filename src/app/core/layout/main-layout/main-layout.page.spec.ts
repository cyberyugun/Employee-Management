import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { AuthService } from '../../auth/auth.service';
import type { AuthUser } from '../../auth/auth.models';
import { MainLayoutPage } from './main-layout.page';

describe('MainLayoutPage', () => {
  const mockUser = signal<AuthUser | null>({
    username: 'admin',
    displayName: 'System Administrator',
    role: 'Administrator',
  });

  beforeEach(async () => {
    mockUser.set({
      username: 'admin',
      displayName: 'System Administrator',
      role: 'Administrator',
    });

    await TestBed.configureTestingModule({
      imports: [MainLayoutPage],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            currentUser: mockUser,
            logout: () => mockUser.set(null),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the main layout', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application branding', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Employee');
    expect(element.textContent).toContain('Management');
  });

  it('should display desktop employee navigation', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const navigation = element.querySelector(
      'nav[aria-label="Primary navigation"]',
    );

    expect(navigation).not.toBeNull();
    expect(navigation?.textContent).toContain('Employees');
    expect(navigation?.textContent).toContain('Add Employee');
  });

  it('should render mobile bottom navigation', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const navigation = element.querySelector(
      'nav[aria-label="Mobile primary navigation"]',
    );

    expect(navigation).not.toBeNull();
    expect(navigation?.textContent).toContain('Employees');
    expect(navigation?.textContent).toContain('Add Employee');
  });

  it('should provide the expected mobile navigation routes', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    const links = fixture.nativeElement.querySelectorAll(
      'nav.mobile-bottom-nav a',
    ) as NodeListOf<HTMLAnchorElement>;

    expect(links.length).toBe(2);
    expect(links[0].getAttribute('href')).toBe('/employees');
    expect(links[1].getAttribute('href')).toBe('/employees/new');
  });

  it('should activate Employees on the employee list route', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    fixture.componentInstance.currentUrl.set('/employees');
    fixture.detectChanges();

    expect(fixture.componentInstance.isEmployeesNavigationActive()).toBe(true);
    expect(fixture.componentInstance.isAddEmployeeNavigationActive()).toBe(false);
  });

  it('should activate Add Employee on the new employee route', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    fixture.componentInstance.currentUrl.set('/employees/new');
    fixture.detectChanges();

    expect(fixture.componentInstance.isEmployeesNavigationActive()).toBe(false);
    expect(fixture.componentInstance.isAddEmployeeNavigationActive()).toBe(true);
  });

  it('should keep Employees active on employee detail routes', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    fixture.componentInstance.currentUrl.set('/employees/emp-123');
    fixture.detectChanges();

    expect(fixture.componentInstance.isEmployeesNavigationActive()).toBe(true);
    expect(fixture.componentInstance.isAddEmployeeNavigationActive()).toBe(false);
  });

  it('should display authenticated user information', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('System Administrator');
    expect(element.textContent).toContain('Administrator');
  });

  it('should generate correct user initials', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    expect(fixture.componentInstance.userInitials()).toBe('SA');
  });

  it('should render router outlet', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('router-outlet')).not.toBeNull();
  });

  it('should open logout confirmation dialog', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);
    fixture.detectChanges();

    fixture.componentInstance.requestLogout();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[role="dialog"]'),
    ).not.toBeNull();
  });

  it('should close logout confirmation dialog', () => {
    const fixture = TestBed.createComponent(MainLayoutPage);

    fixture.componentInstance.requestLogout();
    fixture.componentInstance.cancelLogout();

    expect(fixture.componentInstance.isLogoutDialogOpen()).toBe(false);
  });
});
