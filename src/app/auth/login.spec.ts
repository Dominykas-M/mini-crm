import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LoginComponent } from './login';
import { AuthService } from './auth.service';

describe('LoginComponent', () => {
  const auth = { login: vi.fn() };
  let c: LoginComponent;
  let router: Router;

  beforeEach(() => {
    auth.login.mockReset().mockResolvedValue(undefined);
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    c = TestBed.createComponent(LoginComponent).componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  it('rejects a bad email and a 5-character password', () => {
    c.form.setValue({ email: 'not-an-email', password: '12345' });
    expect(c.form.controls.email.valid).toBe(false);
    expect(c.form.controls.password.hasError('minlength')).toBe(true);
  });

  it('requires both fields', () => {
    expect(c.form.controls.email.hasError('required')).toBe(true);
    expect(c.form.controls.password.hasError('required')).toBe(true);
  });

  it('does not call login when invalid, and marks fields touched', async () => {
    await c.submit();
    expect(auth.login).not.toHaveBeenCalled();
    expect(c.form.controls.email.touched).toBe(true);
  });

  it('logs in and navigates to /crm', async () => {
    c.form.setValue({ email: 'a@b.lt', password: '123456' });
    await c.submit();
    expect(auth.login).toHaveBeenCalledWith('a@b.lt', '123456');
    expect(router.navigate).toHaveBeenCalledWith(['/crm']);
  });

  it('shows "Please wait…" while running and the error message on failure', async () => {
    let reject!: (e: Error) => void;
    auth.login.mockReturnValue(new Promise((_, r) => (reject = r)));
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.componentInstance.form.setValue({ email: 'a@b.lt', password: '123456' });
    const done = fixture.componentInstance.submit();
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toContain('Please wait…');

    reject(new Error('Wrong email or password'));
    await done;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.auth-error').textContent).toContain('Wrong email or password');
    expect(button.disabled).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
