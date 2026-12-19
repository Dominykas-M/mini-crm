import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <h1>Sign in</h1>

      <label for="email">Email address</label>
      <input id="email" type="email" formControlName="email" autocomplete="email" />
      @if (form.controls.email.invalid && form.controls.email.touched) {
        <p class="error">
          {{ form.controls.email.hasError('required') ? 'Email address is required' : 'Enter a valid email address' }}
        </p>
      }

      <label for="password">Password</label>
      <input id="password" type="password" formControlName="password" autocomplete="current-password" />
      @if (form.controls.password.invalid && form.controls.password.touched) {
        <p class="error">
          {{ form.controls.password.hasError('required') ? 'Password is required' : 'Password must be at least 6 characters' }}
        </p>
      }

      @if (error()) {
        <p class="auth-error" role="alert">{{ error() }}</p>
      }
      <button type="submit" class="primary" [disabled]="loading()">{{ loading() ? 'Please wait…' : 'Sign in' }}</button>
      <a routerLink="/register">No account? Sign up</a>
    </form>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');
  form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      await this.router.navigate(['/crm']);
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.loading.set(false);
    }
  }
}
