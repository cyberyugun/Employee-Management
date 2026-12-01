
import {
  AuthCredentials,
  AuthUser,
} from './auth.models';

/**
 * Demo credentials.
 *
 * Development and assessment only.
 * Not suitable for production authentication.
 */
export const DEMO_AUTH_CREDENTIALS: AuthCredentials = {
  username: 'admin',
  password: 'Admin123!',
};

/**
 * Demo authenticated user.
 */
export const DEMO_AUTH_USER: AuthUser = {
  username: 'admin',
  displayName: 'System Administrator',
  role: 'Administrator',
};

/**
 * Browser session storage key.
 */
export const AUTH_SESSION_STORAGE_KEY =
  'employee-management:auth-session:v1';

/**
 * Session schema version.
 */
export const AUTH_SESSION_VERSION = 1 as const;

/**
 * Demo session duration: 8 hours.
 */
export const AUTH_SESSION_DURATION_MS =
  8 * 60 * 60 * 1000;
