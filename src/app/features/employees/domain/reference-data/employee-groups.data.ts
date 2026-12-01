
/**
 * Static employee group reference data.
 *
 * These values are used by:
 * - Employee creation form
 * - Employee filtering
 * - Employee group dropdown
 */

export const EMPLOYEE_GROUPS = [
  'Engineering',
  'Product Management',
  'UI/UX Design',
  'Human Resources',
  'Finance',
  'Marketing',
  'Sales',
  'Operations',
  'Customer Support',
  'Legal',
] as const;

/**
 * Strongly typed employee group.
 */
export type EmployeeGroup =
  (typeof EMPLOYEE_GROUPS)[number];

/**
 * Runtime validation for employee groups.
 */
export function isEmployeeGroup(
  value: unknown,
): value is EmployeeGroup {
  return (
    typeof value === 'string' &&
    (EMPLOYEE_GROUPS as readonly string[]).includes(value)
  );
}
