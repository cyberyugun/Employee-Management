import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { EmployeeService } from '../../application/employee.service';
import { EmployeeValidationError } from '../../application/errors/employee-validation.error';
import type { EmployeeField, EmployeeFieldErrors } from '../../application/errors/employee-validation.error';
import { EMPLOYEE_GROUPS } from '../../domain/reference-data/employee-groups.data';
import type { EmployeeGroup } from '../../domain/reference-data/employee-groups.data';
import { EMPLOYEE_STATUSES } from '../../domain/reference-data/employee-statuses.data';
import type { EmployeeStatus } from '../../domain/reference-data/employee-statuses.data';
import type { CreateEmployeeInput } from '../../domain/models/employee.model';

function toIsoDateTime(localValue: string): string {
  return new Date(localValue).toISOString();
}

function getLocalDateTimeValue(date = new Date()): string {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

@Component({
  selector: 'app-employee-add-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './employee-add.page.html',
  styleUrl: './employee-add.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmployeeAddPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly groups = EMPLOYEE_GROUPS;
  readonly statuses = EMPLOYEE_STATUSES;
  readonly groupSearch = signal('');
  readonly filteredGroups = computed(() => {
    const query = this.groupSearch().trim().toLowerCase();
    return this.groups.filter(group => group.toLowerCase().includes(query));
  });

  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly fieldErrors = signal<EmployeeFieldErrors>({});
  readonly maxBirthDateTime = getLocalDateTimeValue(new Date(new Date().setHours(23, 59, 0, 0)));

  readonly employeeForm = this.formBuilder.group({
    username: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(3)]),
    firstName: this.formBuilder.nonNullable.control('', [Validators.required]),
    lastName: this.formBuilder.nonNullable.control('', [Validators.required]),
    email: this.formBuilder.nonNullable.control('', [Validators.required, Validators.email]),
    birthDate: this.formBuilder.nonNullable.control('', [Validators.required]),
    basicSalary: this.formBuilder.control<number | null>(null, [Validators.required, Validators.min(0)]),
    status: this.formBuilder.nonNullable.control<EmployeeStatus | ''>('', [Validators.required]),
    group: this.formBuilder.nonNullable.control<EmployeeGroup | ''>('', [Validators.required]),
    description: this.formBuilder.nonNullable.control('', [Validators.required]),
  });

  setGroupSearch(value: string): void {
    this.groupSearch.set(value);
  }

  isInvalid(field: EmployeeField): boolean {
    const control = this.employeeForm.get(field);
    return !!this.fieldErrors()[field] ||
      (!!control && control.invalid && (control.touched || control.dirty));
  }

  clearFieldError(field: EmployeeField): void {
    this.fieldErrors.update(errors => {
      const next = { ...errors };
      delete next[field];
      return next;
    });
    if (Object.keys(this.fieldErrors()).length === 0) {
      this.errorMessage.set('');
    }
  }

  fieldError(field: EmployeeField): string {
    const serverError = this.fieldErrors()[field];
    if (serverError) return serverError;

    const control = this.employeeForm.get(field);
    if (!control?.errors) return '';
    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('email')) return 'Enter a valid email address.';
    if (control.hasError('minlength')) return 'Enter at least 3 characters.';
    if (control.hasError('min')) return 'Salary cannot be negative.';
    return 'Please check this value.';
  }

  async onSubmit(): Promise<void> {
    if (this.isSaving()) return;

    this.errorMessage.set('');
    this.fieldErrors.set({});

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const formValue = this.employeeForm.getRawValue();
    if (formValue.basicSalary === null || !formValue.status || !formValue.group) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const input: CreateEmployeeInput = {
      username: formValue.username,
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      birthDate: toIsoDateTime(formValue.birthDate),
      basicSalary: formValue.basicSalary,
      status: formValue.status,
      group: formValue.group,
      description: toIsoDateTime(formValue.description),
    };

    this.isSaving.set(true);

    try {
      await this.employeeService.createEmployee(input);
      await this.router.navigate(['/employees'], {
        queryParams: this.route.snapshot.queryParams,
      });
    } catch (error) {
      if (error instanceof EmployeeValidationError) {
        this.fieldErrors.set(error.fieldErrors);
        this.errorMessage.set('Some employee information needs to be corrected.');
      } else {
        this.errorMessage.set(
          error instanceof Error ? error.message : 'Employee could not be saved.',
        );
      }
    } finally {
      this.isSaving.set(false);
    }
  }

  cancel(): void {
    void this.router.navigate(['/employees'], {
      queryParams: this.route.snapshot.queryParams,
    });
  }
}
