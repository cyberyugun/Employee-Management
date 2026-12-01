
import { inject, Injectable } from '@angular/core';

import {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../domain/models/employee.model';

import { EmployeeRepository } from
  '../domain/repositories/employee.repository';

import { isEmployeeGroup } from
  '../domain/reference-data/employee-groups.data';

import { isEmployeeStatus } from
  '../domain/reference-data/employee-statuses.data';

import { EmployeeValidationError } from
  './errors/employee-validation.error';

/**
 * Normalized input before runtime validation.
 *
 * Group and status temporarily use string because
 * incoming runtime values must still be validated.
 */
type NormalizedEmployeeInput =
  Omit<CreateEmployeeInput, 'status' | 'group'> & {
    status: string;
    group: string;
  };

/**
 * Normalizes employee input before validation
 * and persistence.
 */
function normalizeEmployeeInput(
  input: CreateEmployeeInput,
): NormalizedEmployeeInput {
  return {
    ...input,
    username: input.username.trim(),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim().toLowerCase(),
    status: input.status.trim(),
    group: input.group.trim(),
  };
}

/**
 * Validates ISO datetime values.
 */
function isValidDateTime(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}T/.test(value) &&
    Number.isFinite(Date.parse(value))
  );
}

/**
 * Checks whether a birth date exceeds today's date.
 */
function isFutureDate(value: string): boolean {
  const birthDate = new Date(value);
  const today = new Date();

  birthDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return birthDate.getTime() > today.getTime();
}

/**
 * Employee application service.
 *
 * Responsible for employee business operations
 * and application-level validation.
 */
@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private readonly repository = inject(EmployeeRepository);

  /**
   * Retrieves all employees.
   */
  async getEmployees(): Promise<Employee[]> {
    return this.repository.findAll();
  }

  /**
   * Retrieves an employee by ID.
   */
  async getEmployeeById(
    id: string,
  ): Promise<Employee | null> {
    if (!id.trim()) {
      return null;
    }

    return this.repository.findById(id);
  }

  /**
   * Creates a new employee.
   */
  async createEmployee(
    input: CreateEmployeeInput,
  ): Promise<Employee> {
    const normalizedInput = normalizeEmployeeInput(input);

    const employees = await this.repository.findAll();

    this.validateEmployee(
      normalizedInput,
      employees,
    );

    return this.repository.create(normalizedInput);
  }

  /**
   * Updates an existing employee.
   */
  async updateEmployee(
    input: UpdateEmployeeInput,
  ): Promise<Employee | null> {
    if (!input.id.trim()) {
      return null;
    }

    const existingEmployee =
      await this.repository.findById(input.id);

    if (!existingEmployee) {
      return null;
    }

    const normalizedInput = normalizeEmployeeInput(input);

    const employees = await this.repository.findAll();

    this.validateEmployee(
      normalizedInput,
      employees,
      input.id,
    );

    return this.repository.update({
      ...normalizedInput,
      id: input.id,
    });
  }

  /**
   * Deletes an employee by ID.
   */
  async deleteEmployee(id: string): Promise<boolean> {
    if (!id.trim()) {
      return false;
    }

    return this.repository.delete(id);
  }

  /**
   * Validates employee business rules.
   *
   * After successful validation, the normalized input
   * is guaranteed to satisfy the domain types.
   */
  private validateEmployee(
    input: NormalizedEmployeeInput,
    existingEmployees: Employee[],
    currentEmployeeId?: string,
  ): asserts input is CreateEmployeeInput {
    const errors: Record<string, string> = {};

    // Required field validation

    if (!input.username) {
      errors['username'] = 'Username is required.';
    }

    if (!input.firstName) {
      errors['firstName'] = 'First name is required.';
    }

    if (!input.lastName) {
      errors['lastName'] = 'Last name is required.';
    }

    if (!input.email) {
      errors['email'] = 'Email is required.';
    }

    if (!input.birthDate) {
      errors['birthDate'] = 'Birth date is required.';
    }

    if (!input.status) {
      errors['status'] = 'Status is required.';
    }

    if (!input.group) {
      errors['group'] = 'Employee group is required.';
    }

    if (!input.description) {
      errors['description'] = 'Description is required.';
    }

    // Email validation

    if (
      input.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)
    ) {
      errors['email'] = 'Please enter a valid email address.';
    }

    // Birth date validation

    if (
      input.birthDate &&
      !isValidDateTime(input.birthDate)
    ) {
      errors['birthDate'] = 'Invalid birth date.';
    } else if (
      input.birthDate &&
      isFutureDate(input.birthDate)
    ) {
      errors['birthDate'] =
        'Birth date cannot exceed today.';
    }

    // Basic salary validation

    if (
      typeof input.basicSalary !== 'number' ||
      !Number.isFinite(input.basicSalary) ||
      input.basicSalary < 0
    ) {
      errors['basicSalary'] =
        'Basic salary must be a valid non-negative number.';
    }

    // Description datetime validation

    if (
      input.description &&
      !isValidDateTime(input.description)
    ) {
      errors['description'] =
        'Invalid description datetime.';
    }

    // Employee group validation

    if (
      input.group &&
      !isEmployeeGroup(input.group)
    ) {
      errors['group'] =
        'Please select a valid employee group.';
    }

    // Employee status validation

    if (
      input.status &&
      !isEmployeeStatus(input.status)
    ) {
      errors['status'] =
        'Please select a valid employee status.';
    }

    // Username uniqueness

    const duplicateUsername = existingEmployees.some(
      employee =>
        employee.id !== currentEmployeeId &&
        employee.username.toLowerCase() ===
          input.username.toLowerCase(),
    );

    if (input.username && duplicateUsername) {
      errors['username'] = 'Username already exists.';
    }

    // Email uniqueness

    const duplicateEmail = existingEmployees.some(
      employee =>
        employee.id !== currentEmployeeId &&
        employee.email.toLowerCase() ===
          input.email.toLowerCase(),
    );

    if (input.email && duplicateEmail) {
      errors['email'] = 'Email already exists.';
    }

    if (Object.keys(errors).length > 0) {
      throw new EmployeeValidationError(errors);
    }
  }
}
