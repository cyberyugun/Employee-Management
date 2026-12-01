
import {
  CreateEmployeeInput,
  Employee,
  UpdateEmployeeInput,
} from '../models/employee.model';

/**
 * Employee repository contract.
 *
 * Defines how the application interacts
 * with employee persistence.
 *
 * Infrastructure implementations may use:
 * - LocalStorage
 * - REST API
 * - Database
 */
export abstract class EmployeeRepository {
  abstract findAll(): Promise<Employee[]>;

  abstract findById(id: string): Promise<Employee | null>;

  abstract create(
    input: CreateEmployeeInput,
  ): Promise<Employee>;

  abstract update(
    input: UpdateEmployeeInput,
  ): Promise<Employee | null>;

  abstract delete(id: string): Promise<boolean>;
}
