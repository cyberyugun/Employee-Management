
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { SidebarNavigationComponent } from
  './sidebar-navigation.component';

describe('SidebarNavigationComponent', () => {

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SidebarNavigationComponent,
      ],
      providers: [
        provideRouter([]),
      ],
    }).compileComponents();
  });

  it('should create the sidebar', () => {
    const fixture =
      TestBed.createComponent(SidebarNavigationComponent);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display application branding', () => {
    const fixture =
      TestBed.createComponent(SidebarNavigationComponent);

    fixture.detectChanges();

    expect(
      fixture.nativeElement.textContent,
    ).toContain('Employee');
  });

  it('should render accessible navigation', () => {
    const fixture =
      TestBed.createComponent(SidebarNavigationComponent);

    fixture.detectChanges();

    const element =
      fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('nav[aria-label="Primary navigation"]'),
    ).not.toBeNull();
  });

  
    it('should render employee management navigation link', () => {
        const fixture =
            TestBed.createComponent(SidebarNavigationComponent);

        fixture.detectChanges();

        const element =
            fixture.nativeElement as HTMLElement;

        const link = element.querySelector(
            'nav a.nav-link[routerLink="/employees"]',
        );

        expect(link).not.toBeNull();

        expect(link?.textContent).toContain('Employees');

        expect(link?.getAttribute('href')).toBe('/employees');
    });
});
