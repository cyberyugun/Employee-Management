
import { describe, expect, it } from 'vitest';

import { createEmployeeSeed } from './employee.seed';

import { EMPLOYEE_GROUPS } from
  '../domain/reference-data/employee-groups.data';

import { EMPLOYEE_STATUSES } from
  '../domain/reference-data/employee-statuses.data';

describe('Employee Seed Generator', () => {

  it('should generate exactly 120 employees', () => {
    const employees = createEmployeeSeed();

    expect(employees).toHaveLength(120);
  });

  it('should generate unique employee IDs', () => {
    const employees = createEmployeeSeed();

    const ids = employees.map(employee => employee.id);

    expect(new Set(ids).size).toBe(120);
  });

  it('should generate unique usernames', () => {
    const employees = createEmployeeSeed();

    const usernames = employees.map(
      employee => employee.username,
    );

    expect(new Set(usernames).size).toBe(120);
  });

  it('should generate unique emails', () => {
    const employees = createEmployeeSeed();

    const emails = employees.map(
      employee => employee.email,
    );

    expect(new Set(emails).size).toBe(120);
  });

  it('should use all 10 employee groups', () => {
    const employees = createEmployeeSeed();

    const usedGroups = new Set(
      employees.map(employee => employee.group),
    );

    expect(EMPLOYEE_GROUPS).toHaveLength(10);
    expect(usedGroups.size).toBe(10);

    EMPLOYEE_GROUPS.forEach(group => {
      expect(usedGroups.has(group)).toBe(true);
    });
  });

  it('should use valid employee statuses', () => {
    const employees = createEmployeeSeed();

    employees.forEach(employee => {
      expect(
        EMPLOYEE_STATUSES.includes(employee.status),
      ).toBe(true);
    });
  });

  it('should generate valid employee data', () => {
    const employees = createEmployeeSeed();

    employees.forEach(employee => {
      expect(employee.username.trim()).not.toBe('');
      expect(employee.firstName.trim()).not.toBe('');
      expect(employee.lastName.trim()).not.toBe('');

      expect(employee.email).toMatch(
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      );

      expect(typeof employee.basicSalary).toBe('number');

      expect(Number.isFinite(employee.basicSalary)).toBe(true);

      expect(employee.basicSalary).toBeGreaterThanOrEqual(0);

      expect(Number.isFinite(
        Date.parse(employee.birthDate),
      )).toBe(true);

      expect(Number.isFinite(
        Date.parse(employee.description),
      )).toBe(true);
    });
  });

  it('should not generate future birth dates', () => {
    const employees = createEmployeeSeed();

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    employees.forEach(employee => {
      const birthDate = new Date(employee.birthDate);

      birthDate.setHours(0, 0, 0, 0);

      expect(birthDate.getTime()).toBeLessThanOrEqual(
        today.getTime(),
      );
    });
  });

  it('should generate deterministic employee data', () => {
    const firstGeneration = createEmployeeSeed();

    const secondGeneration = createEmployeeSeed();

    expect(firstGeneration).toEqual(secondGeneration);
  });

});
