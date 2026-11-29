import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthApiService } from '../../../../core/auth/auth-api.service';
import { AuthSessionService } from '../../../../core/auth/auth-session.service';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordResetStore } from './password-reset.store';

const LINK = { clientIdentificationHash: 'client', keyHash: 'key' };
const REQUEST = { newPassword: 'NovaSenha123', newPasswordConfirmation: 'NovaSenha123' };

describe('PasswordResetStore', () => {
  let responses: Subject<unknown>;
  let resetPassword: ReturnType<typeof vi.fn>;
  let clearSession: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.spyOn>;
  let store: PasswordResetStore;

  beforeEach(() => {
    resetPassword = vi.fn(() => {
      responses = new Subject<unknown>();
      return responses.asObservable();
    });
    clearSession = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        PasswordResetStore,
        provideRouter([]),
        { provide: AuthApiService, useValue: { resetPassword } },
        { provide: AuthSessionService, useValue: { clear: clearSession } },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    store = TestBed.inject(PasswordResetStore);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function fail(status: number, body: unknown = null): void {
    responses.error(new HttpErrorResponse({ status, error: body }));
  }

  it('should report a missing link and never send', () => {
    store.start(null);
    store.submit(REQUEST);

    expect(store.status()).toBe('invalid-link');
    expect(store.message()).toBe(PASSWORD_RECOVERY_CONTENT.missingLink);
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('should send a single request while one is pending', () => {
    store.start(LINK);
    store.submit(REQUEST);
    store.submit(REQUEST);

    expect(store.isSubmitting()).toBe(true);
    expect(resetPassword).toHaveBeenCalledTimes(1);
    expect(resetPassword).toHaveBeenCalledWith(LINK, REQUEST);
  });

  it('should clear the session at once and go to /login after 3 seconds', () => {
    vi.useFakeTimers();
    store.start(LINK);
    store.submit(REQUEST);
    responses.next({ success: true, message: 'Senha alterada.' });

    expect(store.status()).toBe('succeeded');
    expect(store.message()).toBe('Senha alterada.');
    expect(clearSession).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2_999);
    expect(navigate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenCalledWith('/login', { replaceUrl: true });

    store.submit(REQUEST);
    expect(resetPassword).toHaveBeenCalledTimes(1);
  });

  it('should go to /login on demand', () => {
    store.goToLogin();

    expect(navigate).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });

  for (const [label, status, body] of [
    ['refused fields', 400, { error: { errors: { newPassword: ['Fraca.'] } } }],
    ['too many attempts', 429, null],
    ['unavailability', 503, null],
  ] as const) {
    it(`should keep the link and the session after ${label}`, () => {
      store.start(LINK);
      store.submit(REQUEST);
      fail(status, body);

      expect(store.status()).toBe('failed');
      expect(clearSession).not.toHaveBeenCalled();

      store.submit(REQUEST);
      expect(store.status()).toBe('submitting');
      expect(store.failure()).toBeNull();
      expect(resetPassword).toHaveBeenCalledTimes(2);
    });
  }

  it('should end on a rejected link without touching the session', () => {
    store.start(LINK);
    store.submit(REQUEST);
    fail(410, { success: false, message: 'Link expirado.' });
    store.submit(REQUEST);

    expect(store.status()).toBe('invalid-link');
    expect(store.message()).toBe('Link expirado.');
    expect(clearSession).not.toHaveBeenCalled();
    expect(resetPassword).toHaveBeenCalledTimes(1);
  });

  it('should give up after 15 seconds', () => {
    vi.useFakeTimers();
    store.start(LINK);
    store.submit(REQUEST);

    vi.advanceTimersByTime(15_000);

    expect(store.status()).toBe('failed');
    expect(store.failure()?.message).toBe(PASSWORD_RECOVERY_CONTENT.resetUnavailable);
    expect(clearSession).not.toHaveBeenCalled();
  });
});
