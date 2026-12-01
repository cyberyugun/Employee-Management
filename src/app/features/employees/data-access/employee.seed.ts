
import { Employee } from '../domain/models/employee.model';

import { EMPLOYEE_GROUPS } from
  '../domain/reference-data/employee-groups.data';

import { EMPLOYEE_STATUSES } from
  '../domain/reference-data/employee-statuses.data';

const FIRST_NAMES: readonly string[] = [
  'Aditya',
  'Andi',
  'Aulia',
  'Budi',
  'Citra',
  'Dimas',
  'Dewi',
  'Eka',
  'Farhan',
  'Fajar',
  'Intan',
  'Kevin',
  'Maya',
  'Nadia',
  'Putri',
  'Rizky',
  'Satria',
  'Tania',
  'Vina',
  'Yoga',
];

const LAST_NAMES: readonly string[] = [
  'Pratama',
  'Wijaya',
  'Saputra',
  'Kusuma',
  'Permata',
  'Ramadhan',
  'Setiawan',
  'Nugraha',
  'Mahendra',
  'Firmansyah',
  'Putra',
  'Lestari',
  'Hidayat',
  'Wibowo',
  'Santoso',
  'Anggraini',
  'Kurniawan',
  'Pangestu',
  'Prakoso',
  'Utami',
];

const padNumber = (value: number): string =>
  String(value).padStart(3, '0');

const toIsoDate = (
  year: number,
  month: number,
  day: number,
  hour = 0,
): string => {
  return new Date(
    Date.UTC(year, month, day, hour),
  ).toISOString();
};

/**
 * Generates deterministic employee seed data.
 *
 * Total: 120 employees.
 *
 * The generator produces the same dataset
 * every time it is executed.
 */
export function createEmployeeSeed(): Employee[] {
  return Array.from({ length: 120 }, (_, index) => {
    const sequence = index + 1;

    const firstName =
      FIRST_NAMES[index % FIRST_NAMES.length];

    const lastName =
      LAST_NAMES[
        Math.floor(index / FIRST_NAMES.length) %
        LAST_NAMES.length
      ];

    const username = `employee${padNumber(sequence)}`;

    const birthYear = 1985 + (index % 20);

    const birthMonth = index % 12;

    const birthDay = (index % 27) + 1;

    const descriptionYear = 2024 + (index % 3);

    const descriptionMonth = (index * 2) % 12;

    const descriptionDay = (index % 27) + 1;

    const salary =
      5_000_000 + ((index * 375_000) % 15_000_000);

    return {
      id: `emp-${padNumber(sequence)}`,

      username,

      firstName,

      lastName,

      email: `${username}@company.test`,

      birthDate: toIsoDate(
        birthYear,
        birthMonth,
        birthDay,
      ),

      basicSalary: salary,

      status:
        EMPLOYEE_STATUSES[
          index % EMPLOYEE_STATUSES.length
        ],

      group:
        EMPLOYEE_GROUPS[
          index % EMPLOYEE_GROUPS.length
        ],

      description: toIsoDate(
        descriptionYear,
        descriptionMonth,
        descriptionDay,
        (index * 3) % 24,
      ),
    };
  });
}
