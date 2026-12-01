
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';

import { Router } from '@angular/router';

import { AuthService } from
  '../../../../core/auth/auth.service';

@Component({
  selector: 'app-employee-list-page',
  standalone: true,
  templateUrl: './employee-list.page.html',
  styleUrl: './employee-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeListPage {

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  /**
   * Reactive authenticated user.
   */
  readonly currentUser = this.authService.currentUser;

  /**
   * Logout confirmation dialog state.
   */
  readonly isLogoutDialogOpen = signal(false);

  constructor() {
    /**
     * Redirect when authentication state becomes inactive.
     *
     * This also handles automatic session expiration
     * while the employee page is still open.
     */
    effect(() => {
      if (!this.authService.isAuthenticated()) {
        void this.router.navigateByUrl('/login');
      }
    });
  }

  /**
   * Open logout confirmation dialog.
   */
  requestLogout(): void {
    this.isLogoutDialogOpen.set(true);
  }

  /**
   * Close logout confirmation dialog.
   */
  cancelLogout(): void {
    this.isLogoutDialogOpen.set(false);
  }

  /**
   * Confirm logout and destroy the session.
   */
  confirmLogout(): void {
    this.isLogoutDialogOpen.set(false);

    this.authService.logout();
  }
}
