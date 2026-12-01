
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
} from '@angular/router';

import { AuthService } from
  '../../../../core/auth/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly formBuilder = inject(FormBuilder);

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  private readonly activatedRoute = inject(ActivatedRoute);

  /**
   * Login form with synchronous validation.
   */
  readonly loginForm = this.formBuilder.nonNullable.group({
    username: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
      ],
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
      ],
    ],
  });

  /**
   * UI state.
   */
  readonly showPassword = signal(false);

  readonly isSubmitting = signal(false);

  readonly errorMessage = signal('');

  readonly currentYear = new Date().getFullYear();

  /**
   * Toggle password visibility.
   */
  togglePasswordVisibility(): void {
    this.showPassword.update(value => !value);
  }

  /**
   * Clear authentication error when user edits form.
   */
  clearError(): void {
    this.errorMessage.set('');
  }

  /**
   * Handle login submission.
   */
  onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    this.errorMessage.set('');

    try {
      const credentials = this.loginForm.getRawValue();

      const authenticated =
        this.authService.login(credentials);

      if (!authenticated) {
        this.errorMessage.set(
          'Username atau password tidak sesuai.',
        );

        this.loginForm.controls.password.reset('');

        return;
      }

      void this.router.navigateByUrl(
        this.getSafeReturnUrl(),
      );

    } catch {
      this.errorMessage.set(
        'Terjadi kesalahan saat login. Silakan coba kembali.',
      );

    } finally {
      this.isSubmitting.set(false);
    }
  }

  /**
   * Prevent external or unsafe redirect destinations.
   */
  private getSafeReturnUrl(): string {
    const returnUrl =
      this.activatedRoute.snapshot.queryParamMap.get(
        'returnUrl',
      );

    if (
      !returnUrl ||
      !returnUrl.startsWith('/') ||
      returnUrl.startsWith('//') ||
      returnUrl.includes('\\')
    ) {
      return '/employees';
    }

    const destinationPath = returnUrl.split(/[?#]/, 1)[0];

    if (destinationPath === '/login') {
      return '/employees';
    }

    return returnUrl;
  }
}
