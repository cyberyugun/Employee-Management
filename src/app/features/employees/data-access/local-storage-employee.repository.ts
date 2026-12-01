
import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

import {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../domain/models/employee.model';

import { EmployeeRepository } from
  '../domain/repositories/employee.repository';

import { createEmployeeSeed } from './employee.seed';
import { EmployeeStorageError } from './employee-storage.error';

export const EMPLOYEE_STORAGE_KEY =
  'employee-management:employees:v1';

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value);
}

function isNonEmptyString(
  value: unknown,
): value is string {
  return typeof value === 'string' &&
    value.trim().length > 0;
}

function isValidDateTime(
  value: unknown,
): value is string {
  return (
    isNonEmptyString(value) &&
    /^\d{4}-\d{2}-\d{2}T/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

/**
 * Runtime validation for persisted employee records.
 */
function isEmployee(value: unknown): value is Employee {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNonEmptyString(value['id']) &&
    isNonEmptyString(value['username']) &&
    isNonEmptyString(value['firstName']) &&
    isNonEmptyString(value['lastName']) &&
    isNonEmptyString(value['email']) &&
    isValidDateTime(value['birthDate']) &&
    typeof value['basicSalary'] === 'number' &&
    Number.isFinite(value['basicSalary']) &&
    value['basicSalary'] >= 0 &&
    isNonEmptyString(value['status']) &&
    isNonEmptyString(value['group']) &&
    isValidDateTime(value['description'])
  );
}

@Injectable({
  providedIn: 'root',
})
export class LocalStorageEmployeeRepository
  extends EmployeeRepository {

  private readonly document = inject(DOCUMENT);

  /**
   * Get browser LocalStorage safely.
   */
  private getStorage(): Storage {
    const browserWindow = this.document.defaultView;

    if (!browserWindow) {
      throw new EmployeeStorageError(
        'Browser storage is unavailable.',
      );
    }

    try {
      return browserWindow.localStorage;
    } catch {
      throw new EmployeeStorageError(
        'Unable to access browser LocalStorage.',
      );
    }
  }

  /**
   * Read and validate persisted employee records.
   *
   * Seed data is initialized only when the key
   * does not exist.
   */
  private readEmployees(): Employee[] {
    let rawData: string | null;

    try {
      rawData = this.getStorage().getItem(
        EMPLOYEE_STORAGE_KEY,
      );
    } catch (error) {
      if (error instanceof EmployeeStorageError) {
        throw error;
      }

      throw new EmployeeStorageError(
        'Failed to read employee data.',
      );
    }

    if (rawData === null) {
      const initialEmployees = createEmployeeSeed();

      this.writeEmployees(initialEmployees);

      return initialEmployees;
    }

    let parsedData: unknown;

    try {
      parsedData = JSON.parse(rawData) as unknown;
    } catch {
      throw new EmployeeStorageError(
        'Employee storage contains invalid JSON. ' +
        'Existing data has been preserved.',
      );
    }

    if (
      !Array.isArray(parsedData) ||
      !parsedData.every(isEmployee)
    ) {
      throw new EmployeeStorageError(
        'Employee storage contains invalid records. ' +
        'Existing data has been preserved.',
      );
    }

    return parsedData;
  }

  /**
   * Persist employee records.
   */
  private writeEmployees(
    employees: Employee[],
  ): void {
    try {
      this.getStorage().setItem(
        EMPLOYEE_STORAGE_KEY,
        JSON.stringify(employees),
      );
    } catch (error) {
      if (error instanceof EmployeeStorageError) {
        throw error;
      }

      throw new EmployeeStorageError(
        'Failed to save employee data. ' +
        'Storage may be unavailable or full.',
      );
    }
  }

  /**
   * Generate a unique technical identifier.
   */
  private generateId(): string {
    const uuid = globalThis.crypto?.randomUUID?.();

    if (uuid) {
      return `emp-${uuid}`;
    }

    return [
      'emp',
      Date.now(),
      Math.random().toString(36).slice(2),
    ].join('-');
  }

  /**
   * Retrieve all employees.
   */
  async findAll(): Promise<Employee[]> {
    return this.readEmployees();
  }

  /**
   * Retrieve employee by ID.
   */
  async findById(
    id: string,
  ): Promise<Employee | null> {
    const employees = this.readEmployees();

    return employees.find(
      employee => employee.id === id,
    ) ?? null;
  }

  /**
   * Create a new employee.
   */
  async create(
    input: CreateEmployeeInput,
  ): Promise<Employee> {
    const employees = this.readEmployees();

    const newEmployee: Employee = {
      ...input,
      id: this.generateId(),
    };

    this.writeEmployees([
      ...employees,
      newEmployee,
    ]);

    return newEmployee;
  }

  /**
   * Update an existing employee.
   */
  async update(
    input: UpdateEmployeeInput,
  ): Promise<Employee | null> {
    const employees = this.readEmployees();

    const index = employees.findIndex(
      employee => employee.id === input.id,
    );

    if (index === -1) {
      return null;
    }

    const updatedEmployees = [...employees];

    updatedEmployees[index] = input;

    this.writeEmployees(updatedEmployees);

    return input;
  }

  /**
   * Delete employee by ID.
   */
  async delete(id: string): Promise<boolean> {
    const employees = this.readEmployees();

    const exists = employees.some(
      employee => employee.id === id,
    );

    if (!exists) {
      return false;
    }

    const updatedEmployees = employees.filter(
      employee => employee.id !== id,
    );

    this.writeEmployees(updatedEmployees);

    return true;
  }
}
