import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { AuthApiService } from '../../../../core/auth/auth-api.service';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordRecoveryStore } from './password-recovery.store';

describe('PasswordRecoveryStore', () => {
  let responses: Subject<unknown>;
  let requestPasswordRecovery: ReturnType<typeof vi.fn>;
  let store: PasswordRecoveryStore;

  beforeEach(() => {
    responses = new Subject<unknown>();
    requestPasswordRecovery = vi.fn(() => responses.asObservable());
    TestBed.configureTestingModule({
      providers: [
        PasswordRecoveryStore,
        { provide: AuthApiService, useValue: { requestPasswordRecovery } },
      ],
    });
    store = TestBed.inject(PasswordRecoveryStore);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should go idle → submitting → sent → idle', () => {
    expect(store.status()).toBe('idle');

    store.submit('maria@example.com');
    expect(store.status()).toBe('submitting');
    expect(store.isSubmitting()).toBe(true);

    responses.next({ success: true, message: 'Enviado.' });
    expect(store.status()).toBe('sent');
    expect(store.message()).toBe('Enviado.');

    store.reset();
    expect(store.status()).toBe('idle');
    expect(store.message()).toBeNull();
    expect(store.failure()).toBeNull();
  });

  it('should go failed → submitting, clearing the failure', () => {
    store.submit('maria@example.com');
    responses.error(new HttpErrorResponse({ status: 503 }));
    expect(store.status()).toBe('failed');
    expect(store.formErrorMessage()).toBe(PASSWORD_RECOVERY_CONTENT.requestUnavailable);

    responses = new Subject<unknown>();
    store.submit('maria@example.com');
    expect(store.status()).toBe('submitting');
    expect(store.failure()).toBeNull();
  });

  it('should trim the e-mail and send only one request at a time', () => {
    store.submit('  maria@example.com ');
    store.submit('maria@example.com');

    expect(requestPasswordRecovery).toHaveBeenCalledTimes(1);
    expect(requestPasswordRecovery).toHaveBeenCalledWith({ email: 'maria@example.com' });
  });

  it('should give up after 15 seconds', () => {
    vi.useFakeTimers();
    store.submit('maria@example.com');

    vi.advanceTimersByTime(14_999);
    expect(store.status()).toBe('submitting');

    vi.advanceTimersByTime(1);
    expect(store.status()).toBe('failed');
    expect(store.formErrorMessage()).toBe(PASSWORD_RECOVERY_CONTENT.requestUnavailable);
  });
});
