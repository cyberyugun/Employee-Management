import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { SidebarNavigationComponent } from './sidebar-navigation.component';

describe('SidebarNavigationComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarNavigationComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the sidebar', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application branding', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Employee');
    expect(element.textContent).toContain('Management');
  });

  it('should render accessible navigation', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(
      element.querySelector('nav[aria-label="Primary navigation"]'),
    ).not.toBeNull();
  });

  it('should render the Employees navigation link', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const link = element.querySelector(
      'nav a[routerLink="/employees"]',
    );

    expect(link).not.toBeNull();
    expect(link?.textContent).toContain('Employees');
    expect(link?.getAttribute('href')).toBe('/employees');
  });

  it('should render the Add Employee navigation link', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const link = element.querySelector(
      'nav a[routerLink="/employees/new"]',
    );

    expect(link).not.toBeNull();
    expect(link?.textContent).toContain('Add Employee');
    expect(link?.getAttribute('href')).toBe('/employees/new');
  });

  it('should activate Employees on an employee detail route', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    fixture.detectChanges();

    fixture.componentInstance.currentUrl.set('/employees/emp-123');
    fixture.detectChanges();

    expect(fixture.componentInstance.isEmployeesActive()).toBe(true);
    expect(fixture.componentInstance.isAddEmployeeActive()).toBe(false);
  });

  it('should activate Add Employee on the new employee route', () => {
    const fixture = TestBed.createComponent(SidebarNavigationComponent);
    fixture.detectChanges();

    fixture.componentInstance.currentUrl.set('/employees/new');
    fixture.detectChanges();

    expect(fixture.componentInstance.isEmployeesActive()).toBe(false);
    expect(fixture.componentInstance.isAddEmployeeActive()).toBe(true);
  });
});
