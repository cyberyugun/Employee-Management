
import { inject, Injectable } from '@angular/core';

import {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../domain/models/employee.model';

import { EmployeeRepository } from
  '../domain/repositories/employee.repository';

import { EmployeeValidator } from
  './validators/employee.validator';

/**
 * Employee application service.
 *
 * Responsible for orchestrating employee use cases.
 *
 * Validation is delegated to EmployeeValidator.
 * Persistence is delegated to EmployeeRepository.
 */
@Injectable({
  providedIn: 'root',
})
export class EmployeeService {

  private readonly repository =
    inject(EmployeeRepository);

  private readonly validator =
    inject(EmployeeValidator);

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

    const employeeId = id.trim();

    if (!employeeId) {
      return null;
    }

    return this.repository.findById(employeeId);
  }

  /**
   * Creates a new employee.
   */
  async createEmployee(
    input: CreateEmployeeInput,
  ): Promise<Employee> {

    const employees =
      await this.repository.findAll();

    const validatedInput =
      this.validator.normalizeAndValidate(
        input,
        employees,
      );

    return this.repository.create(validatedInput);
  }

  /**
   * Updates an existing employee.
   */
  async updateEmployee(
    input: UpdateEmployeeInput,
  ): Promise<Employee | null> {

    const employeeId = input.id.trim();

    if (!employeeId) {
      return null;
    }

    const existingEmployee =
      await this.repository.findById(employeeId);

    if (!existingEmployee) {
      return null;
    }

    const employees =
      await this.repository.findAll();

    const validatedInput =
      this.validator.normalizeAndValidate(
        input,
        employees,
        employeeId,
      );

    return this.repository.update({
      ...validatedInput,
      id: employeeId,
    });
  }

  /**
   * Deletes an employee by ID.
   */
  async deleteEmployee(
    id: string,
  ): Promise<boolean> {

    const employeeId = id.trim();

    if (!employeeId) {
      return false;
    }

    return this.repository.delete(employeeId);
  }
}
