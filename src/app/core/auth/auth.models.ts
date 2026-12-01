
/**
 * Authentication credentials submitted
 * by the login form.
 */
export interface AuthCredentials {
  readonly username: string;
  readonly password: string;
}

/**
 * Represents an authenticated application user.
 */
export interface AuthUser {
  readonly username: string;
  readonly displayName: string;
  readonly role: 'Administrator';
}

/**
 * Versioned browser session metadata.
 *
 * Passwords and credentials must never be stored here.
 */
export interface AuthSession {
  readonly version: 1;
  readonly expiresAt: number;
}
