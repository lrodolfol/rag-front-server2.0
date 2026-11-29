import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { AUTH_API_URL } from '../../../core/config/auth-api-url.token';
import { EMAIL_CONFIRMATION_REDIRECT_DELAY_MS } from '../email-confirmation-content';
import { EmailConfirmationStore } from './email-confirmation.store';

const API_URL = 'http://api.test/api/v1';
const CLIENT_HASH = 'Uk3zq5g0UsLHl7rhilhDbw';
const KEY_HASH = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';
const CONFIRMATION_URL = `${API_URL}/client/${CLIENT_HASH}/confirmation-register/${KEY_HASH}`;
const LINK = { clientIdentificationHash: CLIENT_HASH, keyHash: KEY_HASH };
const CONFIRMED_MESSAGE = 'E-mail confirmado com sucesso.';
const ALREADY_MESSAGE = 'Este e-mail já foi confirmado.';
const INVALID_MESSAGE = 'Link de confirmação inválido. Use o link mais recente.';
const UNAVAILABLE_MESSAGE =
  'Não foi possível confirmar seu e-mail agora. Tente novamente em instantes.';

function body(status: string, message: string): object {
  return { statusCode: 200, success: true, message, data: { status }, error: null };
}

describe('EmailConfirmationStore', () => {
  let store: EmailConfirmationStore;
  let httpTesting: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;
  let consoleSpies: ReturnType<typeof vi.spyOn>[];

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        EmailConfirmationStore,
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: API_URL },
        { provide: AUTH_API_URL, useValue: `${API_URL}/auth` },
      ],
    });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    store = TestBed.inject(EmailConfirmationStore);
    httpTesting = TestBed.inject(HttpTestingController);
    consoleSpies = (['error', 'warn', 'log'] as const).map((method) => vi.spyOn(console, method));
  });

  afterEach(() => {
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
    httpTesting.verify();
    vi.useRealTimers();
  });

  function startAndGetRequest(): TestRequest {
    store.start(LINK);
    return httpTesting.expectOne(CONFIRMATION_URL);
  }

  function advancePastRedirect(): void {
    vi.advanceTimersByTime(EMAIL_CONFIRMATION_REDIRECT_DELAY_MS);
  }

  describe('confirmation success', () => {
    it('should send one request and stay confirming until the answer', () => {
      const request = startAndGetRequest();

      expect(store.status()).toBe('confirming');
      expect(store.message()).toBeNull();
      expect(store.isConfirming()).toBe(true);
      request.flush(body('confirmed', CONFIRMED_MESSAGE));
    });

    it('should show the service message and go to the login after 3 s', () => {
      startAndGetRequest().flush(body('confirmed', CONFIRMED_MESSAGE));

      expect(store.status()).toBe('confirmed');
      expect(store.message()).toBe(CONFIRMED_MESSAGE);
      vi.advanceTimersByTime(EMAIL_CONFIRMATION_REDIRECT_DELAY_MS - 1);
      expect(navigate).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/login', { replaceUrl: true });
    });

    it('should replace the URL on a manual goToLogin and swallow a rejection', async () => {
      navigate.mockRejectedValue(new Error('navigation failed'));

      store.goToLogin();
      await Promise.resolve();

      expect(navigate).toHaveBeenCalledExactlyOnceWith('/login', { replaceUrl: true });
    });

    it('should ignore confirm() while a request is in flight (FR-011)', () => {
      const request = startAndGetRequest();

      store.confirm();

      httpTesting.expectNone(CONFIRMATION_URL);
      request.flush(body('confirmed', CONFIRMED_MESSAGE));
    });

    it('should cancel the redirect when destroyed', () => {
      startAndGetRequest().flush(body('confirmed', CONFIRMED_MESSAGE));

      TestBed.resetTestingModule();
      advancePastRedirect();

      expect(navigate).not.toHaveBeenCalled();
    });

    it('should not redirect by itself when already confirmed', () => {
      startAndGetRequest().flush(body('alreadyConfirmed', ALREADY_MESSAGE));

      advancePastRedirect();

      expect(navigate).not.toHaveBeenCalled();
    });
  });

  describe('confirmation failures', () => {
    const unavailableStatus = { status: 503, statusText: 'Service Unavailable' };

    function expectUnavailable(): void {
      expect(store.status()).toBe('unavailable');
      expect(store.message()).toBe(UNAVAILABLE_MESSAGE);
      expect(store.canRetry()).toBe(true);
    }

    it('should show an incomplete link without calling the service (FR-003)', () => {
      store.start(null);

      expect(store.status()).toBe('invalid-link');
      expect(store.message()).toBe(
        'Link de confirmação inválido. Verifique se você copiou o link completo do e-mail.',
      );
      store.confirm();
      httpTesting.expectNone(CONFIRMATION_URL);
    });

    it('should show the service message on a 400, without retry or redirect', () => {
      startAndGetRequest().flush(
        { success: false, message: INVALID_MESSAGE, data: null },
        { status: 400, statusText: 'Bad Request' },
      );
      advancePastRedirect();

      expect(store.status()).toBe('invalid-link');
      expect(store.message()).toBe(INVALID_MESSAGE);
      expect(store.canRetry()).toBe(false);
      expect(navigate).not.toHaveBeenCalled();
    });

    it('should show the already confirmed state with the service message', () => {
      startAndGetRequest().flush(body('alreadyConfirmed', ALREADY_MESSAGE));

      expect(store.status()).toBe('already-confirmed');
      expect(store.message()).toBe(ALREADY_MESSAGE);
    });

    it('should be unavailable on a 503', () => {
      startAndGetRequest().flush(null, unavailableStatus);

      expectUnavailable();
    });

    it('should be unavailable on a network failure', () => {
      startAndGetRequest().error(new ProgressEvent('error'));

      expectUnavailable();
    });

    it('should give up and cancel the request after 15 s', () => {
      const request = startAndGetRequest();

      vi.advanceTimersByTime(15_000);

      expectUnavailable();
      expect(request.cancelled).toBe(true);
    });

    it('should retry with a single request and redirect on success', () => {
      startAndGetRequest().flush(null, unavailableStatus);

      store.confirm();
      expect(store.status()).toBe('confirming');
      expect(store.isConfirming()).toBe(true);
      store.confirm();
      httpTesting.expectOne(CONFIRMATION_URL).flush(body('confirmed', CONFIRMED_MESSAGE));
      advancePastRedirect();

      expect(store.status()).toBe('confirmed');
      expect(navigate).toHaveBeenCalledExactlyOnceWith('/login', { replaceUrl: true });
    });
  });
});
