import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { EmployeeService } from '../../application/employee.service';
import { EmployeeAddPage } from './employee-add.page';

describe('EmployeeAddPage', () => {
  let createEmployee: ReturnType<typeof vi.fn>;
  let router: Router;

  beforeEach(async () => {
    createEmployee = vi.fn().mockResolvedValue({ id: 'emp-new' });

    await TestBed.configureTestingModule({
      imports: [EmployeeAddPage],
      providers: [
        provideRouter([]),
        { provide: EmployeeService, useValue: { createEmployee } },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should mark all mandatory fields as touched when submitted empty', async () => {
    const fixture = TestBed.createComponent(EmployeeAddPage);
    fixture.detectChanges();

    await fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.employeeForm.invalid).toBe(true);
    expect(fixture.componentInstance.employeeForm.controls.username.touched).toBe(true);
    expect(createEmployee).not.toHaveBeenCalled();
  });

  it('should bind searchable dropdown selections to the reactive form', () => {
    const fixture = TestBed.createComponent(EmployeeAddPage);
    fixture.detectChanges();

    const statusDropdown = fixture.nativeElement.querySelector(
      'app-searchable-dropdown[formcontrolname="status"]',
    ) as HTMLElement;

    const groupDropdown = fixture.nativeElement.querySelector(
      'app-searchable-dropdown[formcontrolname="group"]',
    ) as HTMLElement;

    expect(statusDropdown).not.toBeNull();
    expect(groupDropdown).not.toBeNull();

    const statusTrigger = statusDropdown.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    statusTrigger.click();
    fixture.detectChanges();

    expect(
      statusDropdown.querySelector('.searchable-dropdown__panel--inline'),
    ).not.toBeNull();

    const activeOption = Array.from(
      statusDropdown.querySelectorAll('[role="option"]'),
    ).find(option => option.textContent?.includes('Active')) as HTMLButtonElement;

    activeOption.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.employeeForm.controls.status.value)
      .toBe('Active');

    const groupTrigger = groupDropdown.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    groupTrigger.click();
    fixture.detectChanges();

    expect(
      groupDropdown.querySelector('.searchable-dropdown__panel--inline'),
    ).not.toBeNull();

    const engineeringOption = Array.from(
      groupDropdown.querySelectorAll('[role="option"]'),
    ).find(option => option.textContent?.includes('Engineering')) as HTMLButtonElement;

    engineeringOption.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.employeeForm.controls.group.value)
      .toBe('Engineering');
  });

  it('should create a valid employee and return to the list', async () => {
    const fixture = TestBed.createComponent(EmployeeAddPage);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.employeeForm.setValue({
      username: 'new.employee',
      firstName: 'New',
      lastName: 'Employee',
      email: 'new.employee@company.test',
      birthDate: '1995-01-15T09:00',
      basicSalary: 7_500_000,
      status: 'Active',
      group: 'Engineering',
      description: '2020-01-15T10:00',
    });

    await component.onSubmit();

    expect(createEmployee).toHaveBeenCalledOnce();
    expect(createEmployee).toHaveBeenCalledWith(expect.objectContaining({
      username: 'new.employee',
      email: 'new.employee@company.test',
      basicSalary: 7_500_000,
      group: 'Engineering',
    }));
    expect(router.navigate).toHaveBeenCalledWith(['/employees'], {
      queryParams: expect.any(Object),
    });
  });
});
