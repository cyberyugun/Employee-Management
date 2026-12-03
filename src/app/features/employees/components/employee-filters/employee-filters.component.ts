import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { SearchableDropdownComponent } from
  '../searchable-dropdown/searchable-dropdown.component';

@Component({
  selector: 'app-employee-filters',
  standalone: true,
  imports: [
    FormsModule,
    SearchableDropdownComponent,
  ],
  templateUrl: './employee-filters.component.html',
  styleUrl: './employee-filters.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeFiltersComponent {
  @Input() nameFilter = '';
  @Input() emailFilter = '';
  @Input() groupFilter = '';
  @Input() statusFilter = '';

  @Input() groups: readonly string[] = [];
  @Input() statuses: readonly string[] = [];

  @Output() readonly nameFilterChange =
    new EventEmitter<string>();

  @Output() readonly emailFilterChange =
    new EventEmitter<string>();

  @Output() readonly groupFilterChange =
    new EventEmitter<string>();

  @Output() readonly statusFilterChange =
    new EventEmitter<string>();

  @Output() readonly resetFilters =
    new EventEmitter<void>();
}
