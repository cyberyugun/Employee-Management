export class EmployeeStorageError extends Error {
  constructor(message: string) {
    super(message);

    this.name = 'EmployeeStorageError';
  }
}
