import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { EmployeeService } from '../../application/employee.service';
import { createEmployeeSeed } from '../../data-access/employee.seed';
import type { Employee } from '../../domain/models/employee.model';
import { EmployeeListPage } from './employee-list.page';

describe('EmployeeListPage', () => {
  let employees: Employee[];
  let employeeService: {
    getEmployees: ReturnType<typeof vi.fn>;
    deleteEmployee: ReturnType<typeof vi.fn>;
  };
  let router: Router;

  beforeEach(async () => {
    employees = createEmployeeSeed();
    employeeService = {
      getEmployees: vi.fn().mockResolvedValue(employees),
      deleteEmployee: vi.fn().mockResolvedValue(true),
    };

    await TestBed.configureTestingModule({
      imports: [EmployeeListPage],
      providers: [
        provideRouter([]),
        { provide: EmployeeService, useValue: employeeService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('should create the employee list page and load 120 employees', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.componentInstance.totalEmployees()).toBe(120);
    expect(fixture.nativeElement.textContent).toContain('Employee directory');
  });

  it('should show ten records by default', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.pagedEmployees()).toHaveLength(10);
  });

  it('should apply name and email filters together using AND', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    component.updateNameFilter('Aditya');
    component.updateEmailFilter('employee001@company.test');

    expect(component.filteredEmployees()).toHaveLength(1);
    expect(component.filteredEmployees()[0].username).toBe('employee001');
  });

  it('should update sort direction when the same column is selected', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    expect(component.sortDirection()).toBe('asc');
    component.requestSort('firstName');
    expect(component.sortDirection()).toBe('desc');
  });

  it('should display a yellow notification for the dummy edit action', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    component.showEditNotice(employees[0]);

    expect(component.toastType()).toBe('warning');
    expect(component.toastMessage()).toContain('Edit action selected');
  });

  it('should display a red notification for the dummy delete action', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    component.requestDelete(employees[0]);

    expect(component.toastType()).toBe('danger');
    expect(component.toastMessage()).toContain('Delete action selected');
    expect(employeeService.deleteEmployee).not.toHaveBeenCalled();
  });

  it('should preserve current list filters when opening an employee detail', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;
    component.updateNameFilter('Aditya');
    component.updateEmailFilter('company.test');
    component.openDetail(employees[0]);

    expect(router.navigate).toHaveBeenLastCalledWith(
      ['/employees', employees[0].id],
      expect.objectContaining({
        queryParams: expect.objectContaining({
          name: 'Aditya',
          email: 'company.test',
        }),
      }),
    );
  });

  it('should preserve all filters, pagination and sorting when opening detail', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;

    component.nameFilter.set('Aditya');
    component.emailFilter.set('company.test');
    component.groupFilter.set(employees[0].group);
    component.statusFilter.set(employees[0].status);
    component.currentPage.set(2);
    component.pageSize.set(25);
    component.sortKey.set('email');
    component.sortDirection.set('desc');

    component.openDetail(employees[0]);

    expect(router.navigate).toHaveBeenLastCalledWith(
      ['/employees', employees[0].id],
      expect.objectContaining({
        queryParams: expect.objectContaining({
          name: 'Aditya',
          email: 'company.test',
          group: employees[0].group,
          status: employees[0].status,
          page: 2,
          pageSize: 25,
          sort: 'email',
          direction: 'desc',
        }),
      }),
    );
  });
  
  it('should display the selected group in the dropdown', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);

    fixture.detectChanges();
    await fixture.whenStable();

    const component = fixture.componentInstance;

    // Set selected group in parent Signal.
    component.groupFilter.set('Engineering');

    // Propagate the updated value to EmployeeFiltersComponent.
    fixture.detectChanges();

    // Wait for NgModel and ControlValueAccessor synchronization.
    await fixture.whenStable();

    // Render the synchronized selected value.
    fixture.detectChanges();

    const dropdown = fixture.nativeElement.querySelector(
      'app-employee-filters app-searchable-dropdown .searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    expect(dropdown).not.toBeNull();

    expect(dropdown.textContent?.trim()).toContain('Engineering');
  });

  it('should update the group filter from the searchable dropdown', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const dropdown = fixture.nativeElement.querySelector(
      'app-employee-filters app-searchable-dropdown',
    ) as HTMLElement;

    const trigger = dropdown.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();

    const financeOption = Array.from(
      dropdown.querySelectorAll('[role="option"]'),
    ).find(option => option.textContent?.includes('Finance')) as HTMLButtonElement;

    financeOption.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.groupFilter()).toBe('Finance');
  });

  it('should update the status filter from the searchable dropdown', async () => {
    const fixture = TestBed.createComponent(EmployeeListPage);
    fixture.detectChanges();
    await fixture.whenStable();

    const dropdown = fixture.nativeElement.querySelectorAll(
      'app-employee-filters app-searchable-dropdown',
    )[1] as HTMLElement;

    const trigger = dropdown.querySelector(
      '.searchable-dropdown__trigger',
    ) as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();

    const inactiveOption = Array.from(
      dropdown.querySelectorAll('[role="option"]'),
    ).find(option => option.textContent?.includes('Inactive')) as HTMLButtonElement;

    inactiveOption.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.statusFilter()).toBe('Inactive');
  });

});
