import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from '../../auth/auth.service';
import { SidebarNavigationComponent } from
  './components/sidebar-navigation/sidebar-navigation.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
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

  constructor() {
    effect(() => {
      if (this.currentUser() === null) {
        void this.router.navigateByUrl('/login');
      }
    });
  }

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
