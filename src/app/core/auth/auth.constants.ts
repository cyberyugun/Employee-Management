
import { AuthCredentials, AuthUser } from './auth.models';

/**
 * Demo credentials for technical assessment.
 *
 * WARNING:
 * These credentials are intentionally hardcoded.
 * This is NOT production-grade authentication.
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
