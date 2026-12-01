
import { DOCUMENT } from '@angular/common';

import {
  computed,
  inject,
  Injectable,
  signal,
} from '@angular/core';

import {
  AuthCredentials,
  AuthSession,
  AuthUser,
} from './auth.models';

import {
  AUTH_SESSION_DURATION_MS,
  AUTH_SESSION_STORAGE_KEY,
  AUTH_SESSION_VERSION,
  DEMO_AUTH_CREDENTIALS,
  DEMO_AUTH_USER,
} from './auth.constants';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly document = inject(DOCUMENT);

  /**
   * Automatically expires the authenticated session.
   */
  private expirationTimer:
    ReturnType<typeof setTimeout> | null = null;

  /**
   * Internal authentication state.
   */
  private readonly currentUserState =
    signal<AuthUser | null>(this.restoreSession());

  /**
   * Public read-only user state.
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
   * Authenticate using demo credentials.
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
   * Destroy the current authenticated session.
   */
  logout(): void {
    this.clearExpirationTimer();

    this.currentUserState.set(null);

    const storage = this.getSessionStorage();

    try {
      storage?.removeItem(AUTH_SESSION_STORAGE_KEY);
    } catch {
      // Authentication state remains cleared in memory.
    }
  }

  /**
   * Restore an existing valid session.
   */
  private restoreSession(): AuthUser | null {
    const storage = this.getSessionStorage();

    if (!storage) {
      return null;
    }

    let rawSession: string | null;

    try {
      rawSession = storage.getItem(
        AUTH_SESSION_STORAGE_KEY,
      );
    } catch {
      return null;
    }

    if (!rawSession) {
      return null;
    }

    let parsedSession: unknown;

    try {
      parsedSession = JSON.parse(rawSession);
    } catch {
      this.clearStoredSession(storage);

      return null;
    }

    if (!this.isValidSession(parsedSession)) {
      this.clearStoredSession(storage);

      return null;
    }

    this.scheduleExpiration(parsedSession.expiresAt);

    return DEMO_AUTH_USER;
  }

  /**
   * Validate the session structure and expiration.
   */
  private isValidSession(
    value: unknown,
  ): value is AuthSession {

    if (
      typeof value !== 'object' ||
      value === null
    ) {
      return false;
    }

    const session = value as Record<string, unknown>;

    const expiresAt = session['expiresAt'];

    const now = Date.now();

    return (
      session['version'] === AUTH_SESSION_VERSION &&
      typeof expiresAt === 'number' &&
      Number.isFinite(expiresAt) &&
      expiresAt > now &&
      expiresAt <= now + AUTH_SESSION_DURATION_MS
    );
  }

  /**
   * Persist session metadata.
   *
   * Passwords are never stored.
   */
  private persistSession(): void {
    const expiresAt =
      Date.now() + AUTH_SESSION_DURATION_MS;

    const session: AuthSession = {
      version: AUTH_SESSION_VERSION,
      expiresAt,
    };

    this.scheduleExpiration(expiresAt);

    try {
      this.getSessionStorage()?.setItem(
        AUTH_SESSION_STORAGE_KEY,
        JSON.stringify(session),
      );
    } catch {
      // Authentication remains available in memory.
    }
  }

  /**
   * Schedule automatic session expiration.
   */
  private scheduleExpiration(expiresAt: number): void {
    this.clearExpirationTimer();

    const delay = Math.max(
      0,
      expiresAt - Date.now(),
    );

    this.expirationTimer = setTimeout(() => {
      this.logout();
    }, delay);
  }

  /**
   * Clear existing expiration timer.
   */
  private clearExpirationTimer(): void {
    if (this.expirationTimer !== null) {
      clearTimeout(this.expirationTimer);

      this.expirationTimer = null;
    }
  }

  /**
   * Remove invalid or corrupted session data.
   */
  private clearStoredSession(storage: Storage): void {
    try {
      storage.removeItem(AUTH_SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failures.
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
