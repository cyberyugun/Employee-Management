
import { DOCUMENT } from '@angular/common';

import {
  computed,
  inject,
  Injectable,
  signal,
} from '@angular/core';

import {
  AuthCredentials,
  AuthUser,
} from './auth.models';

import {
  AUTH_SESSION_STORAGE_KEY,
  DEMO_AUTH_CREDENTIALS,
  DEMO_AUTH_USER,
} from './auth.constants';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly document = inject(DOCUMENT);

  /**
   * Internal authentication state.
   */
  private readonly currentUserState =
    signal<AuthUser | null>(this.restoreSession());

  /**
   * Read-only authenticated user state.
   */
  readonly currentUser =
    this.currentUserState.asReadonly();

  /**
   * Reactive authentication status.
   */
  readonly isAuthenticated = computed(
    () => this.currentUserState() !== null,
  );

  /**
   * Authenticate user using hardcoded credentials.
   */
  login(credentials: AuthCredentials): boolean {
    const username = credentials.username
      .trim()
      .toLowerCase();

    const expectedUsername =
      DEMO_AUTH_CREDENTIALS.username.toLowerCase();

    const isValid =
      username === expectedUsername &&
      credentials.password === DEMO_AUTH_CREDENTIALS.password;

    if (!isValid) {
      return false;
    }

    this.currentUserState.set(DEMO_AUTH_USER);

    this.persistSession();

    return true;
  }

  /**
   * Clear authentication state and browser session.
   */
  logout(): void {
    this.currentUserState.set(null);

    try {
      this.getSessionStorage()?.removeItem(
        AUTH_SESSION_STORAGE_KEY,
      );
    } catch {
      // Authentication state is already cleared.
    }
  }

  /**
   * Restore authenticated state from session storage.
   */
  private restoreSession(): AuthUser | null {
    try {
      const session = this.getSessionStorage()?.getItem(
        AUTH_SESSION_STORAGE_KEY,
      );

      return session === 'authenticated'
        ? DEMO_AUTH_USER
        : null;

    } catch {
      return null;
    }
  }

  /**
   * Persist session without storing the password.
   */
  private persistSession(): void {
    try {
      this.getSessionStorage()?.setItem(
        AUTH_SESSION_STORAGE_KEY,
        'authenticated',
      );
    } catch {
      // Authentication remains available in memory.
    }
  }

  /**
   * Safely access browser session storage.
   */
  private getSessionStorage(): Storage | null {
    try {
      return this.document.defaultView?.sessionStorage ?? null;
    } catch {
      return null;
    }
  }
}
