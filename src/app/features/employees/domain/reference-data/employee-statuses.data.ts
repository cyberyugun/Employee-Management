
/**
 * Available employee statuses.
 */

export const EMPLOYEE_STATUSES = [
  'Active',
  'Inactive',
  'On Leave',
] as const;

/**
 * Strongly typed employee status.
 */
export type EmployeeStatus =
  (typeof EMPLOYEE_STATUSES)[number];

/**
 * Runtime validation for employee statuses.
 */
export function isEmployeeStatus(
  value: unknown,
): value is EmployeeStatus {
  return (
    typeof value === 'string' &&
    (EMPLOYEE_STATUSES as readonly string[]).includes(value)
  );
}
