import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { CrmComponent } from './crm';
import { AuthService } from '../auth/auth.service';

describe('CrmComponent', () => {
  const auth = { user$: of({ email: 'jonas@imone.lt' }), logout: vi.fn().mockResolvedValue(undefined) };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [CrmComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }),
  );

  it('shows the user email and the company form', () => {
    const fixture = TestBed.createComponent(CrmComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Logged in as jonas@imone.lt');
    expect(fixture.nativeElement.querySelector('app-company-form form')).toBeTruthy();
  });

  it('logs out and navigates to /login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(CrmComponent);
    fixture.detectChanges();
    await fixture.componentInstance.logout();
    expect(auth.logout).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
