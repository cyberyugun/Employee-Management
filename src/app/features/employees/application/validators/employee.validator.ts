
import { Injectable } from '@angular/core';

import type {
  CreateEmployeeInput,
  Employee,
} from '../../domain/models/employee.model';

import {
  isEmployeeGroup,
} from '../../domain/reference-data/employee-groups.data';

import {
  isEmployeeStatus,
} from '../../domain/reference-data/employee-statuses.data';

import {
  EmployeeValidationError,
} from '../errors/employee-validation.error';

import type {
  EmployeeFieldErrors,
} from '../errors/employee-validation.error';

/**
 * Normalized input before domain validation.
 *
 * Status and group temporarily use string because
 * runtime input must be validated before persistence.
 */
type NormalizedEmployeeInput =
  Omit<CreateEmployeeInput, 'status' | 'group'> & {
    status: string;
    group: string;
  };

/**
 * Safely normalizes text input.
 */
function normalizeText(value: unknown): string {
  return typeof value === 'string'
    ? value.trim()
    : '';
}

/**
 * Normalizes employee input.
 */
function normalizeEmployeeInput(
  input: CreateEmployeeInput,
): NormalizedEmployeeInput {
  return {
    ...input,

    username: normalizeText(input.username),

    firstName: normalizeText(input.firstName),

    lastName: normalizeText(input.lastName),

    email: normalizeText(input.email).toLowerCase(),

    status: normalizeText(input.status),

    group: normalizeText(input.group),
  };
}

/**
 * Validates ISO datetime values.
 */
function isValidDateTime(
  value: unknown,
): value is string {
  return (
    typeof value === 'string' &&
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
 * Employee validator.
 *
 * Responsible for:
 * - Input normalization
 * - Required field validation
 * - Email validation
 * - Birth date validation
 * - Salary validation
 * - Employee group validation
 * - Employee status validation
 * - Username uniqueness
 * - Email uniqueness
 */
@Injectable({
  providedIn: 'root',
})
export class EmployeeValidator {

  /**
   * Normalizes and validates employee input.
   *
   * Returns a domain-compatible input only when
   * all validation rules have passed.
   */
  normalizeAndValidate(
    input: CreateEmployeeInput,
    existingEmployees: readonly Employee[],
    currentEmployeeId?: string,
  ): CreateEmployeeInput {

    const normalizedInput =
      normalizeEmployeeInput(input);

    const errors: EmployeeFieldErrors = {};

    // Required field validation

    if (!normalizedInput.username) {
      errors.username = 'Username is required.';
    }

    if (!normalizedInput.firstName) {
      errors.firstName = 'First name is required.';
    }

    if (!normalizedInput.lastName) {
      errors.lastName = 'Last name is required.';
    }

    if (!normalizedInput.email) {
      errors.email = 'Email is required.';
    }

    if (!normalizedInput.birthDate) {
      errors.birthDate = 'Birth date is required.';
    }

    if (!normalizedInput.status) {
      errors.status = 'Status is required.';
    }

    if (!normalizedInput.group) {
      errors.group = 'Employee group is required.';
    }

    if (!normalizedInput.description) {
      errors.description = 'Description is required.';
    }

    // Email validation

    if (
      normalizedInput.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedInput.email,
      )
    ) {
      errors.email =
        'Please enter a valid email address.';
    }

    // Birth date validation

    if (
      normalizedInput.birthDate &&
      !isValidDateTime(normalizedInput.birthDate)
    ) {
      errors.birthDate = 'Invalid birth date.';
    } else if (
      isValidDateTime(normalizedInput.birthDate) &&
      isFutureDate(normalizedInput.birthDate)
    ) {
      errors.birthDate =
        'Birth date cannot exceed today.';
    }

    // Basic salary validation

    if (
      typeof normalizedInput.basicSalary !== 'number' ||
      !Number.isFinite(normalizedInput.basicSalary) ||
      normalizedInput.basicSalary < 0
    ) {
      errors.basicSalary =
        'Basic salary must be a valid non-negative number.';
    }

    // Description datetime validation

    if (
      normalizedInput.description &&
      !isValidDateTime(normalizedInput.description)
    ) {
      errors.description =
        'Invalid description datetime.';
    }

    // Employee group validation

    if (
      normalizedInput.group &&
      !isEmployeeGroup(normalizedInput.group)
    ) {
      errors.group =
        'Please select a valid employee group.';
    }

    // Employee status validation

    if (
      normalizedInput.status &&
      !isEmployeeStatus(normalizedInput.status)
    ) {
      errors.status =
        'Please select a valid employee status.';
    }

    // Username uniqueness

    const normalizedUsername =
      normalizedInput.username.toLowerCase();

    const duplicateUsername = existingEmployees.some(
      employee =>
        employee.id !== currentEmployeeId &&
        employee.username.trim().toLowerCase() ===
          normalizedUsername,
    );

    if (
      normalizedInput.username &&
      duplicateUsername
    ) {
      errors.username = 'Username already exists.';
    }

    // Email uniqueness

    const normalizedEmail =
      normalizedInput.email.toLowerCase();

    const duplicateEmail = existingEmployees.some(
      employee =>
        employee.id !== currentEmployeeId &&
        employee.email.trim().toLowerCase() ===
          normalizedEmail,
    );

    if (
      normalizedInput.email &&
      duplicateEmail
    ) {
      errors.email = 'Email already exists.';
    }

    // Throw validation errors

    if (Object.keys(errors).length > 0) {
      throw new EmployeeValidationError(errors);
    }

    // Type narrowing after successful validation

    return normalizedInput as CreateEmployeeInput;
  }
}
