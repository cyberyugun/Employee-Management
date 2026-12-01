
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it } from 'vitest';

import {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../domain/models/employee.model';

import { createEmployeeSeed } from './employee.seed';

import {
  EMPLOYEE_STORAGE_KEY,
  LocalStorageEmployeeRepository,
} from './local-storage-employee.repository';

import { EmployeeStorageError } from './employee-storage.error';

/**
 * Isolated in-memory implementation of browser Storage.
 *
 * This prevents repository tests from depending
 * on the actual browser LocalStorage.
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
      throw new Error('Simulated storage read failure.');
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
      throw new Error('Simulated storage write failure.');
    }

    this.values.set(key, String(value));
  }
}

/**
 * Employee fixture factory.
 */
function createEmployeeInput(
  overrides: Partial<CreateEmployeeInput> = {},
): CreateEmployeeInput {
  return {
    username: 'new.employee',
    firstName: 'New',
    lastName: 'Employee',
    email: 'new.employee@company.test',
    birthDate: '1995-01-15T00:00:00.000Z',
    basicSalary: 7_500_000,
    status: 'Active',
    group: 'Engineering',
    description: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('LocalStorageEmployeeRepository', () => {
  let storage: MemoryStorage;

  let repository: LocalStorageEmployeeRepository;

  beforeEach(() => {
    storage = new MemoryStorage();

    const mockDocument = {
      defaultView: {
        localStorage: storage,
      },
    } as unknown as Document;

    TestBed.configureTestingModule({
      providers: [
        LocalStorageEmployeeRepository,
        {
          provide: DOCUMENT,
          useValue: mockDocument,
        },
      ],
    });

    repository = TestBed.inject(
      LocalStorageEmployeeRepository,
    );
  });

  it('should initialize 120 seed employees when storage is empty', async () => {
    const employees = await repository.findAll();

    expect(employees).toHaveLength(120);

    const persistedData = storage.getItem(
      EMPLOYEE_STORAGE_KEY,
    );

    expect(persistedData).not.toBeNull();

    const persistedEmployees = JSON.parse(
      persistedData ?? '[]',
    ) as Employee[];

    expect(persistedEmployees).toEqual(employees);
  });

  it('should not regenerate seed data when storage already exists', async () => {
    const [employee] = createEmployeeSeed();

    storage.setItem(
      EMPLOYEE_STORAGE_KEY,
      JSON.stringify([employee]),
    );

    const employees = await repository.findAll();

    expect(employees).toHaveLength(1);
    expect(employees[0]).toEqual(employee);
  });

  it('should find an employee by ID', async () => {
    const [employee] = createEmployeeSeed();

    storage.setItem(
      EMPLOYEE_STORAGE_KEY,
      JSON.stringify([employee]),
    );

    const result = await repository.findById(employee.id);

    expect(result).toEqual(employee);
  });

  it('should return null when employee ID does not exist', async () => {
    const result = await repository.findById(
      'non-existent-id',
    );

    expect(result).toBeNull();
  });

  it('should create and persist a new employee', async () => {
    const input = createEmployeeInput();

    const created = await repository.create(input);

    expect(created).toMatchObject(input);
    expect(created.id).toBeTruthy();

    const persistedData = storage.getItem(
      EMPLOYEE_STORAGE_KEY,
    );

    const employees = JSON.parse(
      persistedData ?? '[]',
    ) as Employee[];

    expect(employees).toHaveLength(121);

    expect(
      employees.some(employee => employee.id === created.id),
    ).toBe(true);
  });

  it('should update an existing employee', async () => {
    const [employee] = createEmployeeSeed();

    storage.setItem(
      EMPLOYEE_STORAGE_KEY,
      JSON.stringify([employee]),
    );

    const updatedEmployee: UpdateEmployeeInput = {
      ...employee,
      firstName: 'Updated',
    };

    const result = await repository.update(updatedEmployee);

    expect(result).toEqual(updatedEmployee);

    const persistedData = storage.getItem(
      EMPLOYEE_STORAGE_KEY,
    );

    const employees = JSON.parse(
      persistedData ?? '[]',
    ) as Employee[];

    expect(employees[0].firstName).toBe('Updated');
  });

  it('should return null when updating a non-existent employee', async () => {
    const [employee] = createEmployeeSeed();

    const result = await repository.update({
      ...employee,
      id: 'non-existent-id',
    });

    expect(result).toBeNull();
  });

  it('should delete an existing employee', async () => {
    const [employee] = createEmployeeSeed();

    storage.setItem(
      EMPLOYEE_STORAGE_KEY,
      JSON.stringify([employee]),
    );

    const result = await repository.delete(employee.id);

    expect(result).toBe(true);

    const persistedData = storage.getItem(
      EMPLOYEE_STORAGE_KEY,
    );

    const employees = JSON.parse(
      persistedData ?? '[]',
    ) as Employee[];

    expect(employees).toHaveLength(0);
  });

  it('should return false when deleting a non-existent employee', async () => {
    const result = await repository.delete(
      'non-existent-id',
    );

    expect(result).toBe(false);
  });

  it('should throw an error when storage contains invalid JSON', async () => {
    const corruptedData = '{"invalid":';

    storage.setItem(
      EMPLOYEE_STORAGE_KEY,
      corruptedData,
    );

    await expect(
      repository.findAll(),
    ).rejects.toBeInstanceOf(EmployeeStorageError);

    // Existing corrupted data must not be overwritten.
    expect(
      storage.getItem(EMPLOYEE_STORAGE_KEY),
    ).toBe(corruptedData);
  });

  it('should reject invalid employee records', async () => {
    const invalidData = JSON.stringify([
      {
        id: 'broken-record',
      },
    ]);

    storage.setItem(
      EMPLOYEE_STORAGE_KEY,
      invalidData,
    );

    await expect(
      repository.findAll(),
    ).rejects.toBeInstanceOf(EmployeeStorageError);

    expect(
      storage.getItem(EMPLOYEE_STORAGE_KEY),
    ).toBe(invalidData);
  });

  it('should handle storage read failures', async () => {
    storage.failReads = true;

    await expect(
      repository.findAll(),
    ).rejects.toBeInstanceOf(EmployeeStorageError);
  });

  it('should handle storage write failures', async () => {
    storage.failWrites = true;

    await expect(
      repository.findAll(),
    ).rejects.toBeInstanceOf(EmployeeStorageError);
  });
});
