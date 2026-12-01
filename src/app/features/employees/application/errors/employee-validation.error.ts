
import { CreateEmployeeInput } from '../../domain/models/employee.model';

export type EmployeeField = keyof CreateEmployeeInput;

export type EmployeeFieldErrors =
  Partial<Record<EmployeeField, string>>;

export class EmployeeValidationError extends Error {
  constructor(
    public readonly fieldErrors: EmployeeFieldErrors,
  ) {
    super('Employee validation failed.');

    this.name = 'EmployeeValidationError';
  }
}
