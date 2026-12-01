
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
