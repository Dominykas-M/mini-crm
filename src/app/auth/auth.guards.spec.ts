import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { authGuard, guestGuard } from './auth.guards';
import { AuthService } from './auth.service';

function run(guard: typeof authGuard, user: unknown) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AuthService, useValue: { user$: of(user) } }],
  });
  const result = TestBed.runInInjectionContext(() => guard({} as never, {} as never)) as Observable<boolean | UrlTree>;
  return firstValueFrom(result);
}

const url = (r: boolean | UrlTree) => TestBed.inject(Router).serializeUrl(r as UrlTree);

describe('authGuard', () => {
  it('redirects to /login when logged out', async () => expect(url(await run(authGuard, null))).toBe('/login'));
  it('allows when logged in', async () => expect(await run(authGuard, { email: 'a@b.lt' })).toBe(true));
});

describe('guestGuard', () => {
  it('allows when logged out', async () => expect(await run(guestGuard, null)).toBe(true));
  it('redirects to /crm when logged in', async () => expect(url(await run(guestGuard, { email: 'a@b.lt' }))).toBe('/crm'));
});
