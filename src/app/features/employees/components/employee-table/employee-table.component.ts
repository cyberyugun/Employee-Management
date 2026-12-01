import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import type { Employee } from '../../domain/models/employee.model';

export type EmployeeSortKey =
  | 'firstName'
  | 'username'
  | 'email'
  | 'group'
  | 'status'
  | 'basicSalary';

export type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-employee-table',
  standalone: true,
  imports: [],
  templateUrl: './employee-table.component.html',
  styleUrl: './employee-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeTableComponent {
  @Input() employees: readonly Employee[] = [];
  @Input() sortKey: EmployeeSortKey = 'firstName';
  @Input() sortDirection: SortDirection = 'asc';

  @Output() readonly sortRequested = new EventEmitter<EmployeeSortKey>();
  @Output() readonly viewRequested = new EventEmitter<Employee>();
  @Output() readonly editRequested = new EventEmitter<Employee>();
  @Output() readonly deleteRequested = new EventEmitter<Employee>();

  sortLabel(key: EmployeeSortKey): string {
    if (this.sortKey !== key) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  formatCurrency(value: number): string {
    const formatted = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
    return `Rp. ${formatted}`;
  }
}
