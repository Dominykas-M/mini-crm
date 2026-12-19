import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';

export function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')!.value === group.get('confirmPassword')!.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <h1>Sign up</h1>

      <label for="email">Email address</label>
      <input id="email" type="email" formControlName="email" autocomplete="email" />
      @if (form.controls.email.invalid && form.controls.email.touched) {
        <p class="error">
          {{ form.controls.email.hasError('required') ? 'Email address is required' : 'Enter a valid email address' }}
        </p>
      }

      <label for="password">Password</label>
      <input id="password" type="password" formControlName="password" autocomplete="new-password" />
      @if (form.controls.password.invalid && form.controls.password.touched) {
        <p class="error">
          {{ form.controls.password.hasError('required') ? 'Password is required' : 'Password must be at least 6 characters' }}
        </p>
      }

      <label for="confirmPassword">Confirm password</label>
      <input id="confirmPassword" type="password" formControlName="confirmPassword" autocomplete="new-password" />
      @if (form.controls.confirmPassword.touched) {
        @if (form.controls.confirmPassword.hasError('required')) {
          <p class="error">Please confirm your password</p>
        } @else if (form.hasError('mismatch')) {
          <p class="error">Passwords do not match</p>
        }
      }

      @if (error()) {
        <p class="auth-error" role="alert">{{ error() }}</p>
      }
      <button type="submit" class="primary" [disabled]="loading()">{{ loading() ? 'Please wait…' : 'Sign up' }}</button>
      <a routerLink="/login">Already have an account? Sign in</a>
    </form>
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');
  form = inject(FormBuilder).nonNullable.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.register(email, password);
      await this.router.navigate(['/crm']);
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.loading.set(false);
    }
  }
}
