import { Injectable, inject } from '@angular/core';
import {
  Auth,
  authState,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from '@angular/fire/auth';

const MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'This email is already registered',
  'auth/invalid-credential': 'Wrong email or password',
  'auth/wrong-password': 'Wrong email or password',
  'auth/user-not-found': 'Wrong email or password',
  'auth/invalid-email': 'Enter a valid email address',
  'auth/weak-password': 'Password must be at least 6 characters',
  'auth/too-many-requests': 'Too many attempts. Try again later',
  'auth/network-request-failed': 'No internet connection',
};

export function authErrorMessage(code: string | undefined): string {
  return MESSAGES[code ?? ''] ?? 'Something went wrong. Please try again';
}

/** Rethrows any Firebase error as an Error carrying a user-facing message. */
async function friendly<T>(p: () => Promise<T>): Promise<T> {
  try {
    return await p();
  } catch (e) {
    throw new Error(authErrorMessage((e as { code?: string }).code));
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  readonly user$ = authState(this.auth);

  register(email: string, password: string) {
    return friendly(async () => {
      await setPersistence(this.auth, browserLocalPersistence);
      await createUserWithEmailAndPassword(this.auth, email, password);
    });
  }

  login(email: string, password: string) {
    return friendly(async () => {
      await setPersistence(this.auth, browserLocalPersistence);
      await signInWithEmailAndPassword(this.auth, email, password);
    });
  }

  logout() {
    return signOut(this.auth);
  }
}
