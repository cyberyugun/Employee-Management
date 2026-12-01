
import { TestBed } from '@angular/core/testing';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../domain/models/employee.model';

import { EmployeeRepository } from
  '../domain/repositories/employee.repository';

import { EmployeeService } from './employee.service';

import { EmployeeValidationError } from
  './errors/employee-validation.error';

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

/**
 * Employee entity fixture factory.
 */
function createEmployee(
  overrides: Partial<Employee> = {},
): Employee {
  return {
    id: 'emp-001',
    ...createEmployeeInput(),
    ...overrides,
  };
}

/**
 * In-memory repository for isolated service testing.
 *
 * No real LocalStorage is used.
 */
class InMemoryEmployeeRepository extends EmployeeRepository {
  employees: Employee[] = [];

  private nextId = 1;

  async findAll(): Promise<Employee[]> {
    return [...this.employees];
  }

  async findById(id: string): Promise<Employee | null> {
    return this.employees.find(
      employee => employee.id === id,
    ) ?? null;
  }

  async create(input: CreateEmployeeInput): Promise<Employee> {
    const employee: Employee = {
      ...input,
      id: `emp-created-${this.nextId++}`,
    };

    this.employees.push(employee);

    return employee;
  }

  async update(
    input: UpdateEmployeeInput,
  ): Promise<Employee | null> {
    const index = this.employees.findIndex(
      employee => employee.id === input.id,
    );

    if (index === -1) {
      return null;
    }

    this.employees[index] = input;

    return input;
  }

  async delete(id: string): Promise<boolean> {
    const initialLength = this.employees.length;

    this.employees = this.employees.filter(
      employee => employee.id !== id,
    );

    return this.employees.length < initialLength;
  }
}

describe('EmployeeService', () => {
  let service: EmployeeService;

  let repository: InMemoryEmployeeRepository;

  beforeEach(() => {
    repository = new InMemoryEmployeeRepository();

    TestBed.configureTestingModule({
      providers: [
        EmployeeService,
        {
          provide: EmployeeRepository,
          useValue: repository,
        },
      ],
    });

    service = TestBed.inject(EmployeeService);
  });

  // ==========================================
  // READ OPERATIONS
  // ==========================================

  it('should retrieve all employees', async () => {
    const first = createEmployee();

    const second = createEmployee({
      id: 'emp-002',
      username: 'second.employee',
    });

    repository.employees = [first, second];

    const result = await service.getEmployees();

    expect(result).toHaveLength(2);

    expect(result).toEqual([first, second]);
  });

  it('should retrieve an employee by ID', async () => {
    const employee = createEmployee();

    repository.employees = [employee];

    const result = await service.getEmployeeById(
      employee.id,
    );

    expect(result).toEqual(employee);
  });

  it('should return null for an empty employee ID', async () => {
    const result = await service.getEmployeeById(' ');

    expect(result).toBeNull();
  });

  // ==========================================
  // CREATE OPERATIONS
  // ==========================================

  it('should create a valid employee', async () => {
    const input = createEmployeeInput();

    const result = await service.createEmployee(input);

    expect(result).toMatchObject(input);

    expect(result.id).toBeTruthy();

    expect(repository.employees).toHaveLength(1);
  });

  it('should normalize employee input', async () => {
    const input = createEmployeeInput({
      username: '  new.employee  ',
      firstName: '  New  ',
      email: '  NEW.EMPLOYEE@COMPANY.TEST  ',
    });

    const result = await service.createEmployee(input);

    expect(result.username).toBe('new.employee');

    expect(result.firstName).toBe('New');

    expect(result.email).toBe(
      'new.employee@company.test',
    );
  });

  
  it('should reject missing required fields', async () => {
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

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        username: expect.any(String),
        firstName: expect.any(String),
        lastName: expect.any(String),
        email: expect.any(String),
        birthDate: expect.any(String),
        status: expect.any(String),
        group: expect.any(String),
        description: expect.any(String),
      },
    });
  });

  it('should reject an invalid email address', async () => {
    const input = createEmployeeInput({
      email: 'invalid-email',
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        email: expect.any(String),
      },
    });
  });

  it('should reject duplicate usernames', async () => {
    repository.employees = [
      createEmployee({
        username: 'existing.employee',
      }),
    ];

    const input = createEmployeeInput({
      username: 'existing.employee',
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        username: expect.any(String),
      },
    });
  });

  it('should reject duplicate email addresses', async () => {
    repository.employees = [
      createEmployee({
        email: 'existing@company.test',
      }),
    ];

    const input = createEmployeeInput({
      email: 'existing@company.test',
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        email: expect.any(String),
      },
    });
  });

  it('should reject future birth dates', async () => {
    const input = createEmployeeInput({
      birthDate: '2099-01-01T00:00:00.000Z',
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        birthDate: expect.any(String),
      },
    });
  });

  it('should reject invalid birth date formats', async () => {
    const input = createEmployeeInput({
      birthDate: 'invalid-date',
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        birthDate: expect.any(String),
      },
    });
  });

  it('should reject negative or invalid salaries', async () => {
    const input = createEmployeeInput({
      basicSalary: -1000,
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        basicSalary: expect.any(String),
      },
    });
  });

  it('should reject invalid employee groups', async () => {
    const input = createEmployeeInput({
      group: 'Unknown Department' as unknown as CreateEmployeeInput['group'],
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        group: expect.any(String),
      },
    });
  });

  it('should reject invalid employee statuses', async () => {
    const input = createEmployeeInput({
      status: 'Unknown Status' as unknown as CreateEmployeeInput['status'],
    });

    await expect(
      service.createEmployee(input),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        status: expect.any(String),
      },
    });
  });

  // ==========================================
  // UPDATE OPERATIONS
  // ==========================================

  it('should update an existing employee', async () => {
    const employee = createEmployee();

    repository.employees = [employee];

    const input: UpdateEmployeeInput = {
      ...employee,
      firstName: 'Updated',
    };

    const result = await service.updateEmployee(input);

    expect(result?.firstName).toBe('Updated');

    expect(repository.employees[0].firstName).toBe(
      'Updated',
    );
  });

  it('should allow an employee to retain their own username and email', async () => {
    const employee = createEmployee();

    repository.employees = [employee];

    const result = await service.updateEmployee({
      ...employee,
      firstName: 'Updated',
    });

    expect(result?.id).toBe(employee.id);
  });

  it('should reject duplicate email during employee update', async () => {
    const current = createEmployee({
      id: 'emp-001',
    });

    const another = createEmployee({
      id: 'emp-002',
      username: 'another.employee',
      email: 'another@company.test',
    });

    repository.employees = [current, another];

    await expect(
      service.updateEmployee({
        ...current,
        email: another.email,
      }),
    ).rejects.toMatchObject({
      name: 'EmployeeValidationError',
      fieldErrors: {
        email: expect.any(String),
      },
    });
  });

  it('should return null when updating a missing employee', async () => {
    const result = await service.updateEmployee({
      id: 'missing-id',
      ...createEmployeeInput(),
    });

    expect(result).toBeNull();
  });

  // ==========================================
  // DELETE OPERATIONS
  // ==========================================

  it('should delete an existing employee', async () => {
    const employee = createEmployee();

    repository.employees = [employee];

    const result = await service.deleteEmployee(
      employee.id,
    );

    expect(result).toBe(true);

    expect(repository.employees).toHaveLength(0);
  });

  it('should return false when deleting a missing employee', async () => {
    const result = await service.deleteEmployee(
      'missing-id',
    );

    expect(result).toBe(false);
  });

  it('should return false when deleting with an empty ID', async () => {
    const result = await service.deleteEmployee(' ');

    expect(result).toBe(false);
  });
});
