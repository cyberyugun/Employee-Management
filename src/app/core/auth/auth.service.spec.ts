
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  AUTH_SESSION_STORAGE_KEY,
  DEMO_AUTH_CREDENTIALS,
  DEMO_AUTH_USER,
} from './auth.constants';

import { AuthService } from './auth.service';

/**
 * Isolated in-memory session storage.
 */
class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

  failReads = false;
  failWrites = false;

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    if (this.failReads) {
      throw new Error('Storage read failure');
    }

    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.failWrites) {
      throw new Error('Storage write failure');
    }

    this.values.set(key, String(value));
  }
}

describe('AuthService', () => {
  let storage: MemoryStorage;

  let service: AuthService | undefined;

  function getService(): AuthService {
    service ??= TestBed.inject(AuthService);

    return service;
  }

  beforeEach(() => {
    storage = new MemoryStorage();
    service = undefined;

    const mockDocument = {
      defaultView: {
        sessionStorage: storage,
      },
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        {
          provide: DOCUMENT,
          useValue: mockDocument,
        },
      ],
    });
  });

  it('should start unauthenticated when no session exists', () => {
    const authService = getService();

    expect(authService.isAuthenticated()).toBe(false);

    expect(authService.currentUser()).toBeNull();
  });

  it('should authenticate with valid credentials', () => {
    const authService = getService();

    const result = authService.login(
      DEMO_AUTH_CREDENTIALS,
    );

    expect(result).toBe(true);

    expect(authService.isAuthenticated()).toBe(true);

    expect(authService.currentUser()).toEqual(
      DEMO_AUTH_USER,
    );

    expect(
      storage.getItem(AUTH_SESSION_STORAGE_KEY),
    ).toBe('authenticated');
  });

  it('should normalize username before authentication', () => {
    const authService = getService();

    const result = authService.login({
      username: ' ADMIN ',
      password: DEMO_AUTH_CREDENTIALS.password,
    });

    expect(result).toBe(true);

    expect(authService.isAuthenticated()).toBe(true);
  });

  it('should reject invalid credentials', () => {
    const authService = getService();

    const result = authService.login({
      username: 'admin',
      password: 'WrongPassword123!',
    });

    expect(result).toBe(false);

    expect(authService.isAuthenticated()).toBe(false);

    expect(authService.currentUser()).toBeNull();

    expect(
      storage.getItem(AUTH_SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('should restore an existing authenticated session', () => {
    storage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      'authenticated',
    );

    const authService = getService();

    expect(authService.isAuthenticated()).toBe(true);

    expect(authService.currentUser()).toEqual(
      DEMO_AUTH_USER,
    );
  });

  it('should clear authentication state when logging out', () => {
    const authService = getService();

    authService.login(DEMO_AUTH_CREDENTIALS);

    expect(authService.isAuthenticated()).toBe(true);

    authService.logout();

    expect(authService.isAuthenticated()).toBe(false);

    expect(authService.currentUser()).toBeNull();

    expect(
      storage.getItem(AUTH_SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('should handle session storage read failures', () => {
    storage.failReads = true;

    const authService = getService();

    expect(authService.isAuthenticated()).toBe(false);

    expect(authService.currentUser()).toBeNull();
  });

  it('should handle session storage write failures', () => {
    const authService = getService();

    storage.failWrites = true;

    const result = authService.login(
      DEMO_AUTH_CREDENTIALS,
    );

    expect(result).toBe(true);

    expect(authService.isAuthenticated()).toBe(true);

    expect(authService.currentUser()).toEqual(
      DEMO_AUTH_USER,
    );
  });
});
