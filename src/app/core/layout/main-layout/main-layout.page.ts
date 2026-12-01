
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';

import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './main-layout.page.html',
  styleUrl: './main-layout.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutPage {

  private readonly authService = inject(AuthService);

  /**
   * Reactive authenticated user.
   */
  readonly currentUser = this.authService.currentUser;

  /**
   * Generate user initials for avatar.
   */
  readonly userInitials = computed(() => {
    const displayName =
      this.currentUser()?.displayName.trim() ?? '';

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
}
