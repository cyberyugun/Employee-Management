import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { EmployeeService } from '../../application/employee.service';
import type { Employee } from '../../domain/models/employee.model';

@Component({
  selector: 'app-employee-detail-page',
  standalone: true,
  templateUrl: './employee-detail.page.html',
  styleUrl: './employee-detail.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeDetailPage implements OnInit {
  private readonly employeeService = inject(EmployeeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly employee = signal<Employee | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    void this.loadEmployee();
  }

  async loadEmployee(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const id = this.route.snapshot.paramMap.get('id') ?? '';
      this.employee.set(await this.employeeService.getEmployeeById(id));
      if (!this.employee()) {
        this.errorMessage.set('The employee record may have been removed or the link is invalid.');
      }
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'Employee details could not be loaded.',
      );
    } finally {
      this.isLoading.set(false);
    }
  }

  formatCurrency(value: number): string {
    const formatted = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
    return `Rp. ${formatted}`;
  }

  formatDate(value: string, includeTime = false): string {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '—';

    return new Intl.DateTimeFormat('id-ID', includeTime
      ? { dateStyle: 'long', timeStyle: 'short' }
      : { dateStyle: 'long' },
    ).format(date);
  }

  backToList(): void {
    void this.router.navigate(['/employees'], {
      queryParams: this.route.snapshot.queryParams,
    });
  }
}
