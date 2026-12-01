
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

import type { AuthUser } from
  '../../auth/auth.models';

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
      imports: [
        MainLayoutPage,
      ],

      providers: [
        provideRouter([]),

        {
          provide: AuthService,
          useValue: {
            currentUser: mockUser,
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the main layout', () => {
    const fixture =
      TestBed.createComponent(MainLayoutPage);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application branding', () => {
    const fixture =
      TestBed.createComponent(MainLayoutPage);

    fixture.detectChanges();

    const element =
      fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Employee');

    expect(element.textContent).toContain('Management');
  });

  it('should display employee navigation', () => {
    const fixture =
      TestBed.createComponent(MainLayoutPage);

    fixture.detectChanges();

    const element =
      fixture.nativeElement as HTMLElement;

    const navigation =
      element.querySelector('nav');

    expect(navigation).not.toBeNull();

    expect(navigation?.textContent).toContain('Employees');
  });

  it('should display authenticated user information', () => {
    const fixture =
      TestBed.createComponent(MainLayoutPage);

    fixture.detectChanges();

    const element =
      fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain(
      'System Administrator',
    );

    expect(element.textContent).toContain(
      'Administrator',
    );
  });

  it('should generate correct user initials', () => {
    const fixture =
      TestBed.createComponent(MainLayoutPage);

    fixture.detectChanges();

    expect(
      fixture.componentInstance.userInitials(),
    ).toBe('SA');
  });

  it('should render router outlet', () => {
    const fixture =
      TestBed.createComponent(MainLayoutPage);

    fixture.detectChanges();

    const element =
      fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('router-outlet'),
    ).not.toBeNull();
  });

});
