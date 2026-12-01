
import {
  describe,
  expect,
  it,
} from 'vitest';

import type {
  CreateEmployeeInput,
  Employee,
} from '../../domain/models/employee.model';

import {
  EmployeeValidationError,
} from '../errors/employee-validation.error';

import { EmployeeValidator } from
  './employee.validator';

function createEmployeeInput(
  overrides: Partial<CreateEmployeeInput> = {},
): CreateEmployeeInput {

  return {
    username: 'jdoe',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    birthDate: '1990-01-01T00:00:00.000Z',
    basicSalary: 5000000,
    status: 'Active',
    group: 'Engineering',
    description: '2026-12-01T08:30:00.000Z',
    ...overrides,
  };
}

function createEmployee(
  id: string,
  input: CreateEmployeeInput = createEmployeeInput(),
): Employee {
  return {
    ...input,
    id,
  };
}

function captureValidationError(
  action: () => unknown,
): EmployeeValidationError {

  try {
    action();
  } catch (error) {
    if (error instanceof EmployeeValidationError) {
      return error;
    }

    throw error;
  }

  throw new Error(
    'Expected EmployeeValidationError to be thrown.',
  );
}

describe('EmployeeValidator', () => {

  const validator = new EmployeeValidator();

  it('should normalize employee input', () => {

    const input = createEmployeeInput({
      username: '  jdoe  ',
      firstName: '  John  ',
      lastName: '  Doe  ',
      email: ' JOHN.DOE@EXAMPLE.COM ',
      status: ' Active ' as unknown as CreateEmployeeInput['status'],
      group: ' Engineering ' as unknown as CreateEmployeeInput['group'],
    });

    const result = validator.normalizeAndValidate(
      input,
      [],
    );

    expect(result.username).toBe('jdoe');
    expect(result.firstName).toBe('John');
    expect(result.lastName).toBe('Doe');
    expect(result.email).toBe('john.doe@example.com');
    expect(result.status).toBe('Active');
    expect(result.group).toBe('Engineering');
  });

  it('should reject missing required fields', () => {

    const input = createEmployeeInput({
      username: ' ',
      firstName: ' ',
      lastName: ' ',
      email: ' ',
      birthDate: '',
      status: ' ' as unknown as CreateEmployeeInput['status'],
      group: ' ' as unknown as CreateEmployeeInput['group'],
      description: '',
    });

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(input, []),
    );

    expect(error.fieldErrors).toMatchObject({
      username: expect.any(String),
      firstName: expect.any(String),
      lastName: expect.any(String),
      email: expect.any(String),
      birthDate: expect.any(String),
      status: expect.any(String),
      group: expect.any(String),
      description: expect.any(String),
    });
  });

  it('should reject invalid email addresses', () => {

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          email: 'invalid-email',
        }),
        [],
      ),
    );

    expect(error.fieldErrors['email']).toBe(
      'Please enter a valid email address.',
    );
  });

  it('should reject invalid birth dates', () => {

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          birthDate: 'invalid-date',
        }),
        [],
      ),
    );

    expect(error.fieldErrors['birthDate']).toBe(
      'Invalid birth date.',
    );
  });

  it('should reject future birth dates', () => {

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          birthDate: '2999-01-01T00:00:00.000Z',
        }),
        [],
      ),
    );

    expect(error.fieldErrors['birthDate']).toBe(
      'Birth date cannot exceed today.',
    );
  });

  it('should reject negative salaries', () => {

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          basicSalary: -1000,
        }),
        [],
      ),
    );

    expect(error.fieldErrors['basicSalary']).toBe(
      'Basic salary must be a valid non-negative number.',
    );
  });

  it('should reject invalid description datetime', () => {

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          description: 'invalid-date',
        }),
        [],
      ),
    );

    expect(error.fieldErrors['description']).toBe(
      'Invalid description datetime.',
    );
  });

  it('should reject invalid employee groups', () => {

    const input = createEmployeeInput({
      group: 'Unknown Department' as unknown as CreateEmployeeInput['group'],
    });

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(input, []),
    );

    expect(error.fieldErrors['group']).toBe(
      'Please select a valid employee group.',
    );
  });

  it('should reject invalid employee statuses', () => {

    const input = createEmployeeInput({
      status: 'Unknown Status' as unknown as CreateEmployeeInput['status'],
    });

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(input, []),
    );

    expect(error.fieldErrors['status']).toBe(
      'Please select a valid employee status.',
    );
  });

  it('should reject duplicate usernames', () => {

    const existingEmployee = createEmployee('emp-001');

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          username: 'JDOE',
        }),
        [existingEmployee],
      ),
    );

    expect(error.fieldErrors['username']).toBe(
      'Username already exists.',
    );
  });

  it('should reject duplicate emails', () => {

    const existingEmployee = createEmployee('emp-001');

    const error = captureValidationError(() =>
      validator.normalizeAndValidate(
        createEmployeeInput({
          email: 'JOHN.DOE@EXAMPLE.COM',
        }),
        [existingEmployee],
      ),
    );

    expect(error.fieldErrors['email']).toBe(
      'Email already exists.',
    );
  });

  it('should allow the current employee to retain their username and email during update', () => {

    const existingEmployee = createEmployee('emp-001');

    const result = validator.normalizeAndValidate(
      existingEmployee,
      [existingEmployee],
      existingEmployee.id,
    );

    expect(result.username).toBe('jdoe');
    expect(result.email).toBe('john.doe@example.com');
  });

});
