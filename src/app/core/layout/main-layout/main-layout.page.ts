import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';

import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { AuthService } from '../../auth/auth.service';
import { SidebarNavigationComponent } from
  './components/sidebar-navigation/sidebar-navigation.component';

function normalizePath(url: string): string {
  const path = url.split(/[?#]/, 1)[0];
  return path.replace(/\/+$/, '') || '/';
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    SidebarNavigationComponent,
  ],
  templateUrl: './main-layout.page.html',
  styleUrl: './main-layout.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly currentUser = this.authService.currentUser;
  readonly isLogoutDialogOpen = signal(false);
  readonly currentUrl = signal(this.router.url);

  readonly isEmployeesNavigationActive = computed(() => {
    const path = normalizePath(this.currentUrl());

    return path === '/employees' ||
      (path.startsWith('/employees/') && path !== '/employees/new');
  });

  readonly isAddEmployeeNavigationActive = computed(
    () => normalizePath(this.currentUrl()) === '/employees/new',
  );

  readonly userInitials = computed(() => {
    const displayName = this.currentUser()?.displayName.trim() ?? '';

    if (!displayName) {
      return 'AD';
    }

    return displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase();
  });

  constructor() {
    effect(() => {
      if (this.currentUser() === null) {
        void this.router.navigateByUrl('/login');
      }
    });

    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd,
        ),
        takeUntilDestroyed(),
      )
      .subscribe(event => {
        this.currentUrl.set(event.urlAfterRedirects);
      });
  }

  requestLogout(): void {
    this.isLogoutDialogOpen.set(true);
  }

  cancelLogout(): void {
    this.isLogoutDialogOpen.set(false);
  }

  confirmLogout(): void {
    this.isLogoutDialogOpen.set(false);
    this.authService.logout();
  }
}
