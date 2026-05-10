import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  FormBuilder,
  Validators,
} from '@angular/forms';

import {
  Router,
} from '@angular/router';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {

  // SERVICES
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // UI STATE
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly isLoading = signal(false);
  protected readonly returnUrl = signal('/articles');

  // PASSWORD VISIBILITY
  protected readonly showPassword = signal(false);

  // FORM
  protected readonly form = this.formBuilder.nonNullable.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email,
      ],
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(6),
      ],
    ],
  });

  // FORM VALIDITY
  protected readonly isFormValid = computed(
    () => this.form.valid
  );

  ngOnInit(): void {

    // REDIRECT IF ALREADY LOGGED IN
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/articles']);
      return;
    }

    // GET RETURN URL
    const returnUrl =
      this.router.routerState.snapshot.root
        .queryParams['returnUrl'];

    if (
      typeof returnUrl === 'string' &&
      returnUrl.trim()
    ) {
      this.returnUrl.set(returnUrl);
    }
  }

  // LOGIN
  protected submit(): void {

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.errorMessage.set(
        'Please correct the highlighted fields.'
      );

      return;
    }

    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.authService
      .login(this.form.getRawValue())
      .subscribe({

        next: () => {

          this.isLoading.set(false);

          void this.router.navigateByUrl(
            this.returnUrl()
          );
        },

        error: (error: unknown) => {

          this.isLoading.set(false);

          this.errorMessage.set(
            this.extractErrorMessage(
              error,
              'Unable to log in right now.'
            )
          );
        },
      });
  }

  // TOGGLE PASSWORD
  protected togglePasswordVisibility(): void {
    this.showPassword.update(value => !value);
  }

  // FIELD ERROR
  protected controlError(
    controlName: 'email' | 'password'
  ): string | null {

    const control =
      this.form.controls[controlName];

    if (
      !control.touched &&
      !control.dirty
    ) {
      return null;
    }

    // REQUIRED
    if (control.hasError('required')) {
      return `${this.labelFor(controlName)} is required.`;
    }

    // EMAIL
    if (
      controlName === 'email' &&
      control.hasError('email')
    ) {
      return 'Enter a valid email address.';
    }

    // MIN LENGTH
    if (
      controlName === 'password' &&
      control.hasError('minlength')
    ) {
      return 'Password must be at least 6 characters long.';
    }

    return null;
  }

  // LABEL FORMATTER
  private labelFor(controlName: string): string {

    return (
      controlName.charAt(0).toUpperCase() +
      controlName.slice(1)
    );
  }

  // ERROR HANDLER
  private extractErrorMessage(
    error: unknown,
    fallbackMessage: string
  ): string {

    if (
      error instanceof Error &&
      error.message
    ) {
      return error.message;
    }

    return fallbackMessage;
  }
}