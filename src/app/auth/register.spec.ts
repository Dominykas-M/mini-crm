import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RegisterComponent } from './register';
import { AuthService } from './auth.service';

describe('RegisterComponent', () => {
  const auth = { register: vi.fn() };
  let c: RegisterComponent;
  let router: Router;

  beforeEach(() => {
    auth.register.mockReset().mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    c = TestBed.createComponent(RegisterComponent).componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('rejects a bad email and a 5-character password', () => {
    c.form.setValue({ email: 'bad@', password: '12345', confirmPassword: '12345' });
    expect(c.form.controls.email.valid).toBe(false);
    expect(c.form.controls.password.hasError('minlength')).toBe(true);
  });

  it('flags a mismatched confirm password', () => {
    c.form.setValue({ email: 'a@b.lt', password: '123456', confirmPassword: '654321' });
    expect(c.form.hasError('mismatch')).toBe(true);
    expect(c.form.valid).toBe(false);
  });

  it('requires the confirm password', () => {
    c.form.setValue({ email: 'a@b.lt', password: '123456', confirmPassword: '' });
    expect(c.form.controls.confirmPassword.hasError('required')).toBe(true);
  });

  it('shows "Passwords do not match" once touched', () => {
    const fixture = TestBed.createComponent(RegisterComponent);
    fixture.componentInstance.form.setValue({ email: 'a@b.lt', password: '123456', confirmPassword: '1234567' });
    fixture.componentInstance.form.markAllAsTouched();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Passwords do not match');
  });

  it('does not register when invalid', async () => {
    c.form.setValue({ email: 'a@b.lt', password: '123456', confirmPassword: 'x' });
    await c.submit();
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('registers and navigates to /crm when valid', async () => {
    c.form.setValue({ email: 'a@b.lt', password: '123456', confirmPassword: '123456' });
    await c.submit();
    expect(auth.register).toHaveBeenCalledWith('a@b.lt', '123456');
    expect(router.navigate).toHaveBeenCalledWith(['/crm']);
  });

  it('shows the Firebase error message', async () => {
    auth.register.mockRejectedValue(new Error('This email is already registered'));
    c.form.setValue({ email: 'a@b.lt', password: '123456', confirmPassword: '123456' });
    await c.submit();
    expect(c.error()).toBe('This email is already registered');
    expect(c.loading()).toBe(false);
  });
});
