import { authErrorMessage } from './auth.service';

describe('authErrorMessage', () => {
  it.each([
    ['auth/email-already-in-use', 'This email is already registered'],
    ['auth/invalid-credential', 'Wrong email or password'],
    ['auth/wrong-password', 'Wrong email or password'],
    ['auth/user-not-found', 'Wrong email or password'],
    ['auth/invalid-email', 'Enter a valid email address'],
    ['auth/weak-password', 'Password must be at least 6 characters'],
    ['auth/too-many-requests', 'Too many attempts. Try again later'],
    ['auth/network-request-failed', 'No internet connection'],
    ['auth/something-new', 'Something went wrong. Please try again'],
    [undefined, 'Something went wrong. Please try again'],
  ])('%s → %s', (code, message) => expect(authErrorMessage(code)).toBe(message));
});
