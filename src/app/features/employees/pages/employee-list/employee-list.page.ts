import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, ParamMap } from '@angular/router';

import { EMPLOYEE_GROUPS } from '../../domain/reference-data/employee-groups.data';
import { EMPLOYEE_STATUSES } from '../../domain/reference-data/employee-statuses.data';
import type { Employee } from '../../domain/models/employee.model';
import { EmployeeService } from '../../application/employee.service';
import { EmployeeTableComponent } from '../../components/employee-table/employee-table.component';
import type { EmployeeSortKey, SortDirection } from '../../components/employee-table/employee-table.component';
import { EmployeeFiltersComponent } from '../../components/employee-filters/employee-filters.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-employee-list-page',
  standalone: true,
  imports: [
    EmployeeFiltersComponent,
    EmployeeTableComponent,
  ],
  templateUrl: './employee-list.page.html',
  styleUrl: './employee-list.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeListPage implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly employees = signal<Employee[]>([]);
  readonly isLoading = signal(true);
  readonly loadError = signal('');

  readonly nameFilter = signal('');
  readonly emailFilter = signal('');
  readonly groupFilter = signal('');
  readonly statusFilter = signal('');
  readonly pageSize = signal(10);
  readonly currentPage = signal(1);
  readonly sortKey = signal<EmployeeSortKey>('firstName');
  readonly sortDirection = signal<SortDirection>('asc');

  readonly groups = EMPLOYEE_GROUPS;
  readonly statuses = EMPLOYEE_STATUSES;
  readonly pageSizeOptions = [10, 25, 50];

  readonly filteredEmployees = computed(() => {
    const name = this.nameFilter().trim().toLowerCase();
    const email = this.emailFilter().trim().toLowerCase();
    const group = this.groupFilter();
    const status = this.statusFilter();

    const filtered = this.employees().filter(employee => {
      const fullName = `${employee.firstName} ${employee.lastName}`.toLowerCase();
      const nameMatches = !name ||
        fullName.includes(name) ||
        employee.username.toLowerCase().includes(name);
      const emailMatches = !email || employee.email.toLowerCase().includes(email);
      const groupMatches = !group || employee.group === group;
      const statusMatches = !status || employee.status === status;

      return nameMatches && emailMatches && groupMatches && statusMatches;
    });

    const key = this.sortKey();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;

    return filtered.sort((first, second) => {
      const firstValue = first[key];
      const secondValue = second[key];

      if (typeof firstValue === 'number' && typeof secondValue === 'number') {
        return (firstValue - secondValue) * direction;
      }

      return String(firstValue).localeCompare(String(secondValue), 'id', {
        sensitivity: 'base',
        numeric: true,
      }) * direction;
    });
  });

  readonly totalEmployees = computed(() => this.employees().length);
  readonly activeEmployees = computed(() =>
    this.employees().filter(employee => employee.status === 'Active').length,
  );
  readonly totalGroups = computed(() =>
    new Set(this.employees().map(employee => employee.group)).size,
  );
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredEmployees().length / this.pageSize())),
  );
  readonly pagedEmployees = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredEmployees().slice(start, start + this.pageSize());
  });
  readonly firstVisibleRecord = computed(() =>
    this.filteredEmployees().length === 0
      ? 0
      : (this.currentPage() - 1) * this.pageSize() + 1,
  );
  readonly lastVisibleRecord = computed(() =>
    Math.min(this.currentPage() * this.pageSize(), this.filteredEmployees().length),
  );

  readonly toastMessage = signal('');
  readonly toastType = signal<'success' | 'warning' | 'danger'>('success');
  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.toastTimer) clearTimeout(this.toastTimer);
    });
  }

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        this.restoreFiltersFromUrl(params);
      });

    void this.loadEmployees();
  }

  async loadEmployees(): Promise<void> {
    this.isLoading.set(true);
    this.loadError.set('');

    try {
      this.employees.set(await this.employeeService.getEmployees());
      this.currentPage.set(Math.min(this.currentPage(), this.totalPages()));
    } catch (error) {
      this.loadError.set(
        error instanceof Error
          ? error.message
          : 'Employee data could not be loaded. Please refresh the page.',
      );
    } finally {
      this.isLoading.set(false);
    }
  }

  updateNameFilter(value: string): void {
    this.nameFilter.set(value);
    this.resetToFirstPageAndSync();
  }

  updateEmailFilter(value: string): void {
    this.emailFilter.set(value);
    this.resetToFirstPageAndSync();
  }

  updateGroupFilter(value: string): void {
    this.groupFilter.set(value);
    this.resetToFirstPageAndSync();
  }

  updateStatusFilter(value: string): void {
    this.statusFilter.set(value);
    this.resetToFirstPageAndSync();
  }

  resetFilters(): void {
    this.nameFilter.set('');
    this.emailFilter.set('');
    this.groupFilter.set('');
    this.statusFilter.set('');
    this.currentPage.set(1);
    this.syncQueryParams();
  }

  changePageSize(value: string): void {
    const parsed = Number(value);
    if (![10, 25, 50].includes(parsed)) return;
    this.pageSize.set(parsed);
    this.currentPage.set(1);
    this.syncQueryParams();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
    this.syncQueryParams();
  }

  requestSort(key: EmployeeSortKey): void {
    if (this.sortKey() === key) {
      this.sortDirection.update(direction => direction === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDirection.set('asc');
    }
    this.syncQueryParams();
  }

  navigateToAdd(): void {
    void this.router.navigate(['/employees/new'], {
      queryParams: this.navigationQueryParams(),
      queryParamsHandling: 'merge',
    });
  }

  openDetail(employee: Employee): void {
    void this.router.navigate(
      ['/employees', employee.id],
      {
        queryParams: this.navigationQueryParams(),
        queryParamsHandling: 'merge',
      },
    );
  }

  showEditNotice(employee: Employee): void {
    this.showToast(
      `Edit action selected for ${employee.firstName} ${employee.lastName}.`,
      'warning',
    );
  }

  requestDelete(employee: Employee): void {
    this.showToast(
      `Delete action selected for ${employee.firstName} ${employee.lastName}.`,
      'danger',
    );
  }

  private restoreFiltersFromUrl(
    params: ParamMap,
  ): void {
    this.nameFilter.set(
      params.get('name') ?? '',
    );

    this.emailFilter.set(
      params.get('email') ?? '',
    );

    const requestedGroup = (
      params.get('group') ?? ''
    ).trim().toLowerCase();

    const matchedGroup = this.groups.find(
      group => group.toLowerCase() === requestedGroup,
    );

    this.groupFilter.set(matchedGroup ?? '');

    this.statusFilter.set(
      params.get('status') ?? '',
    );

    const requestedSize = Number(
      params.get('pageSize'),
    );

    if ([10, 25, 50].includes(requestedSize)) {
      this.pageSize.set(requestedSize);
    }

    const requestedPage = Number(
      params.get('page'),
    );

    if (
      Number.isInteger(requestedPage) &&
      requestedPage > 0
    ) {
      this.currentPage.set(requestedPage);
    }

    const allowedSortKeys: EmployeeSortKey[] = [
      'firstName',
      'username',
      'email',
      'group',
      'status',
      'basicSalary',
    ];

    const requestedSort =
      params.get('sort') as EmployeeSortKey | null;

    if (
      requestedSort &&
      allowedSortKeys.includes(requestedSort)
    ) {
      this.sortKey.set(requestedSort);
    }

    this.sortDirection.set(
      params.get('direction') === 'desc'
        ? 'desc'
        : 'asc',
    );
  }

  private resetToFirstPageAndSync(): void {
    this.currentPage.set(1);
    this.syncQueryParams();
  }

  private navigationQueryParams(): Record<string, string | number | null> {
    return {
      name: this.nameFilter() || null,
      email: this.emailFilter() || null,
      group: this.groupFilter() || null,
      status: this.statusFilter() || null,
      page: this.currentPage(),
      pageSize: this.pageSize(),
      sort: this.sortKey(),
      direction: this.sortDirection(),
    };
  }

  private syncQueryParams(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.navigationQueryParams(),
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private showToast(message: string, type: 'success' | 'warning' | 'danger'): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastMessage.set(message);
    this.toastType.set(type);
    this.toastTimer = setTimeout(() => this.toastMessage.set(''), 3500);
  }
}
