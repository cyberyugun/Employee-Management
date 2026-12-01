import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EmployeeService } from '../../application/employee.service';
import { createEmployeeSeed } from '../../data-access/employee.seed';
import { EmployeeDetailPage } from './employee-detail.page';

describe('EmployeeDetailPage', () => {
  const employee = createEmployeeSeed()[0];
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeDetailPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: () => employee.id },
              queryParams: { name: 'Aditya', page: '2' },
            },
          },
        },
        {
          provide: EmployeeService,
          useValue: { getEmployeeById: vi.fn().mockResolvedValue(employee) },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should load and display the requested employee', async () => {
    const fixture = TestBed.createComponent(EmployeeDetailPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.employee()?.id).toBe(employee.id);
    expect(fixture.nativeElement.textContent).toContain(employee.email);
    expect(fixture.nativeElement.textContent).toContain('Employee details');
  });

  it('should format salary as Indonesian Rupiah with two decimal places', () => {
    const fixture = TestBed.createComponent(EmployeeDetailPage);
    expect(fixture.componentInstance.formatCurrency(7_500_000)).toBe('Rp. 7.500.000,00');
  });

  it('should return to the employee list with the previous query parameters', () => {
    const fixture = TestBed.createComponent(EmployeeDetailPage);
    fixture.componentInstance.backToList();

    expect(router.navigate).toHaveBeenCalledWith(['/employees'], {
      queryParams: { name: 'Aditya', page: '2' },
    });
  });
});
