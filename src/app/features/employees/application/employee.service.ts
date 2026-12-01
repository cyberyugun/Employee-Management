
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
 * Validation rules are delegated to EmployeeValidator.
 * Persistence operations are delegated to EmployeeRepository.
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

    if (!input.id.trim()) {
      return null;
    }

    const existingEmployee =
      await this.repository.findById(input.id);

    if (!existingEmployee) {
      return null;
    }

    const employees =
      await this.repository.findAll();

    const validatedInput =
      this.validator.normalizeAndValidate(
        input,
        employees,
        input.id,
      );

    return this.repository.update({
      ...validatedInput,
      id: input.id,
    });
  }

  /**
   * Deletes an employee by ID.
   */
  async deleteEmployee(
    id: string,
  ): Promise<boolean> {

    if (!id.trim()) {
      return false;
    }

    return this.repository.delete(id);
  }
}
