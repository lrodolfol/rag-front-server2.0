import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';
import { AuthRedirectService } from '../../../core/auth/auth-redirect.service';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { BusinessApiService } from '../../../core/business/business-api.service';
import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { FeedbackSnackbarService } from '../../../core/feedback/feedback-snackbar.service';
import {
  DASHBOARD_TIMEOUT_MS,
  DELETE_FAILURE_MESSAGE,
  DELETE_SUCCESS_MESSAGE,
} from '../dashboard-content';
import { DashboardStore } from './dashboard.store';

const BASE_URL = 'http://api.test/api/v1';
const BUSINESS_URL = `${BASE_URL}/42/business`;
const VALID_SESSION = {
  accessToken: 'eyJhbGciOi.token.assinatura',
  tokenType: 'Bearer',
  expiresAt: '2999-01-01T00:00:00Z',
  clientId: 42,
};
const FOUND_BODY = {
  statusCode: 200,
  success: true,
  message: 'Negócio encontrado com sucesso.',
  data: { client: { id: 42 }, business: { name: 'Padaria Pão Quente' } },
  error: null,
};
const NO_BUSINESS_BODY = { ...FOUND_BODY, data: { client: { id: 42 }, business: null } };

describe('DashboardStore', () => {
  let httpTesting: HttpTestingController;
  let redirect: { redirectToLogin: ReturnType<typeof vi.fn>; signOut: ReturnType<typeof vi.fn> };
  let injector: EnvironmentInjector;
  let store: DashboardStore;
  let injectorDestroyed: boolean;
  let consoleSpies: ReturnType<typeof vi.spyOn>[];
  let snackbar: { open: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    sessionStorage.clear();
    redirect = { redirectToLogin: vi.fn(), signOut: vi.fn() };
    snackbar = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE_URL },
        { provide: AuthRedirectService, useValue: redirect },
        { provide: FeedbackSnackbarService, useValue: snackbar },
      ],
    });
    TestBed.inject(AuthSessionService).save(VALID_SESSION);
    httpTesting = TestBed.inject(HttpTestingController);
    injector = createEnvironmentInjector([DashboardStore], TestBed.inject(EnvironmentInjector));
    store = injector.get(DashboardStore);
    injectorDestroyed = false;
    consoleSpies = (['error', 'warn', 'log'] as const).map((method) => vi.spyOn(console, method));
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
    if (!injectorDestroyed) {
      injector.destroy();
    }
    httpTesting.verify({ ignoreCancelled: true });
    sessionStorage.clear();
  });

  function loadAndFlush(body: object, status = 200): void {
    store.load();
    httpTesting
      .expectOne(BUSINESS_URL)
      .flush(body, { status, statusText: status === 200 ? 'OK' : 'Erro' });
  }

  it('should start in loading without a business', () => {
    expect(store.status()).toBe('loading');
    expect(store.business()).toBeNull();
  });

  it('should go to loaded with the business when found', () => {
    loadAndFlush(FOUND_BODY);
    expect(store.status()).toBe('loaded');
    expect(store.business()).toEqual({ name: 'Padaria Pão Quente' });
  });

  it('should go to empty on HTTP 404', () => {
    loadAndFlush({ success: false, data: null }, 404);
    expect(store.status()).toBe('empty');
    expect(store.business()).toBeNull();
  });

  it('should go to empty on 200 with data null', () => {
    loadAndFlush(NO_BUSINESS_BODY);
    expect(store.status()).toBe('empty');
    expect(store.business()).toBeNull();
  });

  it('should go to failed on HTTP 500', () => {
    loadAndFlush({ success: false, message: 'Erro interno' }, 500);
    expect(store.status()).toBe('failed');
  });

  it('should go to failed on a network error', () => {
    store.load();
    httpTesting.expectOne(BUSINESS_URL).error(new ProgressEvent('error'), { status: 0 });
    expect(store.status()).toBe('failed');
  });

  it('should go to failed on invalid data', () => {
    loadAndFlush({ ...FOUND_BODY, data: { client: { id: 42 }, business: { name: '   ' } } });
    expect(store.status()).toBe('failed');
  });

  it('should go to failed when there is no answer in 30 s', () => {
    vi.useFakeTimers();
    store.load();
    const request = httpTesting.expectOne(BUSINESS_URL);
    vi.advanceTimersByTime(DASHBOARD_TIMEOUT_MS - 1);
    expect(store.status()).toBe('loading');
    vi.advanceTimersByTime(1);
    expect(store.status()).toBe('failed');
    expect(request.cancelled).toBe(true);
  });

  it('should go back to loading and clear the business when retrying', () => {
    loadAndFlush({}, 500);
    expect(store.status()).toBe('failed');

    store.load();
    expect(store.status()).toBe('loading');
    expect(store.business()).toBeNull();
    httpTesting.expectOne(BUSINESS_URL).flush(FOUND_BODY);
    expect(store.status()).toBe('loaded');
  });

  it('should ignore load() while a request is in flight', () => {
    store.load();
    store.load();
    const requests = httpTesting.match(BUSINESS_URL);
    expect(requests.length).toBe(1);
    requests[0].flush(FOUND_BODY);
  });

  it('should redirect to /login without a request when the session is gone', () => {
    loadAndFlush({}, 500);
    TestBed.inject(AuthSessionService).clear();

    store.load();

    expect(redirect.redirectToLogin).toHaveBeenCalledTimes(1);
    httpTesting.expectNone(BUSINESS_URL);
    expect(store.status()).toBe('failed');
  });

  it('should cancel the pending request when destroyed', () => {
    store.load();
    const request = httpTesting.expectOne(BUSINESS_URL);
    injector.destroy();
    injectorDestroyed = true;
    expect(request.cancelled).toBe(true);
  });

  describe('client first name', () => {
    const CLIENT = { id: 42, name: 'Maria Silva' };
    const FOUND_WITH_NAME = { ...FOUND_BODY, data: { ...FOUND_BODY.data, client: CLIENT } };
    const NO_BUSINESS_WITH_NAME = { ...NO_BUSINESS_BODY, data: { client: CLIENT, business: null } };

    it('should start without a first name', () => {
      expect(store.clientFirstName()).toBeNull();
    });

    it('should keep the first name when the business is found', () => {
      loadAndFlush(FOUND_WITH_NAME);
      expect(store.status()).toBe('loaded');
      expect(store.clientFirstName()).toBe('Maria');
    });

    it('should keep the first name when there is no business yet', () => {
      loadAndFlush(NO_BUSINESS_WITH_NAME);
      expect(store.status()).toBe('empty');
      expect(store.clientFirstName()).toBe('Maria');
    });

    it('should keep the first name after the deletion is verified', () => {
      loadAndFlush(FOUND_WITH_NAME);
      store.requestDeletion();
      store.confirmDeletion();
      httpTesting
        .expectOne({ method: 'DELETE', url: BUSINESS_URL })
        .flush({ statusCode: 200, success: true, message: 'ok', data: null, error: null });
      httpTesting.expectOne({ method: 'GET', url: BUSINESS_URL }).flush(NO_BUSINESS_WITH_NAME);

      expect(store.status()).toBe('empty');
      expect(store.clientFirstName()).toBe('Maria');
    });

    it('should stay null on HTTP 500', () => {
      loadAndFlush({ success: false, message: 'Erro interno' }, 500);
      expect(store.status()).toBe('failed');
      expect(store.clientFirstName()).toBeNull();
    });

    it('should stay null on a network error', () => {
      store.load();
      httpTesting.expectOne(BUSINESS_URL).error(new ProgressEvent('error'), { status: 0 });
      expect(store.status()).toBe('failed');
      expect(store.clientFirstName()).toBeNull();
    });

    it('should stay null on timeout', () => {
      vi.useFakeTimers();
      store.load();
      httpTesting.expectOne(BUSINESS_URL);
      vi.advanceTimersByTime(DASHBOARD_TIMEOUT_MS);
      expect(store.status()).toBe('failed');
      expect(store.clientFirstName()).toBeNull();
    });

    it('should clear the first name while reloading', () => {
      loadAndFlush(FOUND_WITH_NAME);
      expect(store.clientFirstName()).toBe('Maria');

      store.load();
      expect(store.status()).toBe('loading');
      expect(store.clientFirstName()).toBeNull();
      httpTesting.expectOne(BUSINESS_URL).flush(FOUND_WITH_NAME);
      expect(store.clientFirstName()).toBe('Maria');
    });

    const withoutName: readonly [string, object, string][] = [
      ['found', FOUND_BODY, 'loaded'],
      ['no business', NO_BUSINESS_BODY, 'empty'],
    ];
    for (const [label, body, status] of withoutName) {
      it(`should keep the page valid without a name (${label})`, () => {
        loadAndFlush(body);
        expect(store.status()).toBe(status);
        expect(store.clientFirstName()).toBeNull();
      });
    }
  });

  describe('deletion', () => {
    const DELETED_BODY = {
      statusCode: 200,
      success: true,
      message: 'Negócio removido com sucesso.',
      data: null,
      error: null,
    };
    const NOT_FOUND_BODY = { statusCode: 404, success: false, data: null };

    function expectDelete() {
      const request = httpTesting.expectOne({ method: 'DELETE', url: BUSINESS_URL });
      expect(request.request.body).toBeNull();
      return request;
    }

    function expectGet() {
      return httpTesting.expectOne({ method: 'GET', url: BUSINESS_URL });
    }

    function startDeleting(): void {
      loadAndFlush(FOUND_BODY);
      store.requestDeletion();
      store.confirmDeletion();
    }

    function flush(
      request: ReturnType<HttpTestingController['expectOne']>,
      body: object,
      status = 200,
    ): void {
      request.flush(body, { status, statusText: status === 200 ? 'OK' : 'Erro' });
    }

    function expectFailureKeepingCard(): void {
      expect(store.status()).toBe('loaded');
      expect(store.business()).toEqual({ name: 'Padaria Pão Quente' });
      expect(store.deletionStatus()).toBe('idle');
      expect(snackbar.open).toHaveBeenCalledExactlyOnceWith(
        DELETE_FAILURE_MESSAGE,
        'error',
        'Fechar',
      );
    }

    describe('US1 — confirm and delete', () => {
      it('should start idle', () => {
        expect(store.deletionStatus()).toBe('idle');
      });

      it('should go to confirming on requestDeletion() with a loaded business', () => {
        loadAndFlush(FOUND_BODY);
        store.requestDeletion();
        expect(store.deletionStatus()).toBe('confirming');
        httpTesting.expectNone({ method: 'DELETE' });
      });

      it('should ignore requestDeletion() while loading', () => {
        store.load();
        store.requestDeletion();
        expect(store.deletionStatus()).toBe('idle');
        expectGet().flush(FOUND_BODY);
      });

      const notLoaded: readonly [string, object, number][] = [
        ['empty', NO_BUSINESS_BODY, 200],
        ['failed', {}, 500],
      ];
      for (const [label, body, status] of notLoaded) {
        it(`should ignore requestDeletion() when ${label}`, () => {
          loadAndFlush(body, status);
          store.requestDeletion();
          expect(store.deletionStatus()).toBe('idle');
        });
      }

      it('should ignore confirmDeletion() outside confirming', () => {
        loadAndFlush(FOUND_BODY);
        store.confirmDeletion();
        expect(store.deletionStatus()).toBe('idle');
        httpTesting.expectNone({ method: 'DELETE' });
      });

      it('should go to deleting and send exactly one DELETE on confirmDeletion()', () => {
        startDeleting();
        expect(store.deletionStatus()).toBe('deleting');
        store.confirmDeletion();
        store.requestDeletion();
        expect(store.deletionStatus()).toBe('deleting');
        const requests = httpTesting.match({ method: 'DELETE', url: BUSINESS_URL });
        expect(requests.length).toBe(1);
        flush(requests[0], DELETED_BODY);
        flush(expectGet(), NO_BUSINESS_BODY);
      });

      it('should verify with one GET after 200 without going back to loading', () => {
        startDeleting();
        flush(expectDelete(), DELETED_BODY);
        const verification = expectGet();
        expect(store.status()).toBe('loaded');
        expect(store.deletionStatus()).toBe('deleting');
        expect(snackbar.open).not.toHaveBeenCalled();
        flush(verification, NO_BUSINESS_BODY);
      });

      const noBusiness: readonly [string, object, number][] = [
        ['business null', NO_BUSINESS_BODY, 200],
        ['HTTP 404', NOT_FOUND_BODY, 404],
      ];
      for (const [label, body, status] of noBusiness) {
        it(`should go to empty with the success snackbar when the GET answers ${label}`, () => {
          startDeleting();
          flush(expectDelete(), DELETED_BODY);
          flush(expectGet(), body, status);

          expect(store.status()).toBe('empty');
          expect(store.business()).toBeNull();
          expect(store.deletionStatus()).toBe('idle');
          expect(snackbar.open).toHaveBeenCalledExactlyOnceWith(
            DELETE_SUCCESS_MESSAGE,
            'success',
            'Fechar',
          );
        });
      }

      it('should treat DELETE 404 as deleted and confirm with the GET (FR-009)', () => {
        startDeleting();
        flush(expectDelete(), NOT_FOUND_BODY, 404);
        flush(expectGet(), NO_BUSINESS_BODY);

        expect(store.status()).toBe('empty');
        expect(snackbar.open).toHaveBeenCalledExactlyOnceWith(
          DELETE_SUCCESS_MESSAGE,
          'success',
          'Fechar',
        );
      });
    });

    describe('US2 — give up', () => {
      it('should go back to idle without a request on cancelDeletion() while confirming', () => {
        loadAndFlush(FOUND_BODY);
        store.requestDeletion();
        store.cancelDeletion();

        expect(store.deletionStatus()).toBe('idle');
        expect(store.status()).toBe('loaded');
        expect(store.business()).toEqual({ name: 'Padaria Pão Quente' });
        httpTesting.expectNone({ method: 'DELETE' });
      });

      it('should ignore cancelDeletion() while deleting and keep the request', () => {
        startDeleting();
        store.cancelDeletion();

        expect(store.deletionStatus()).toBe('deleting');
        const request = expectDelete();
        expect(request.cancelled).toBe(false);
        flush(request, DELETED_BODY);
        flush(expectGet(), NO_BUSINESS_BODY);
      });

      it('should do nothing on cancelDeletion() while idle', () => {
        loadAndFlush(FOUND_BODY);
        store.cancelDeletion();
        expect(store.deletionStatus()).toBe('idle');
        expect(store.status()).toBe('loaded');
      });
    });

    describe('US3 — failures', () => {
      it('should keep the card and show the failure snackbar on DELETE 500 without a GET', () => {
        startDeleting();
        flush(expectDelete(), { success: false }, 500);
        httpTesting.expectNone({ method: 'GET' });
        expectFailureKeepingCard();
      });

      it('should keep the card and show the failure snackbar on a network error', () => {
        startDeleting();
        expectDelete().error(new ProgressEvent('error'), { status: 0 });
        httpTesting.expectNone({ method: 'GET' });
        expectFailureKeepingCard();
      });

      it('should fail on 200 with success false', () => {
        startDeleting();
        flush(expectDelete(), { ...DELETED_BODY, success: false });
        httpTesting.expectNone({ method: 'GET' });
        expectFailureKeepingCard();
      });

      it('should fail without a GET when the DELETE does not answer in 30 s', () => {
        loadAndFlush(FOUND_BODY);
        vi.useFakeTimers();
        store.requestDeletion();
        store.confirmDeletion();
        const request = expectDelete();
        vi.advanceTimersByTime(DASHBOARD_TIMEOUT_MS - 1);
        expect(store.deletionStatus()).toBe('deleting');
        vi.advanceTimersByTime(1);

        expect(request.cancelled).toBe(true);
        httpTesting.expectNone({ method: 'GET' });
        expectFailureKeepingCard();
      });

      it('should show the business returned by the GET and the failure snackbar (FR-011)', () => {
        startDeleting();
        flush(expectDelete(), DELETED_BODY);
        flush(expectGet(), {
          ...FOUND_BODY,
          data: { client: { id: 42 }, business: { name: 'Padaria Renovada' } },
        });

        expect(store.status()).toBe('loaded');
        expect(store.business()).toEqual({ name: 'Padaria Renovada' });
        expect(store.deletionStatus()).toBe('idle');
        expect(snackbar.open).toHaveBeenCalledExactlyOnceWith(
          DELETE_FAILURE_MESSAGE,
          'error',
          'Fechar',
        );
      });

      const verificationFailures: readonly [string, object, number][] = [
        ['HTTP 500', {}, 500],
        [
          'invalid data',
          { ...FOUND_BODY, data: { client: { id: 42 }, business: { name: ' ' } } },
          200,
        ],
      ];
      for (const [label, body, status] of verificationFailures) {
        it(`should go to failed without a snackbar when the GET fails with ${label} (FR-012)`, () => {
          startDeleting();
          flush(expectDelete(), DELETED_BODY);
          flush(expectGet(), body, status);

          expect(store.status()).toBe('failed');
          expect(store.business()).toBeNull();
          expect(store.deletionStatus()).toBe('idle');
          expect(snackbar.open).not.toHaveBeenCalled();
        });
      }

      it('should go to failed when the GET does not answer in 30 s', () => {
        loadAndFlush(FOUND_BODY);
        vi.useFakeTimers();
        store.requestDeletion();
        store.confirmDeletion();
        flush(expectDelete(), DELETED_BODY);
        const verification = expectGet();

        vi.advanceTimersByTime(DASHBOARD_TIMEOUT_MS);

        expect(verification.cancelled).toBe(true);
        expect(store.status()).toBe('failed');
        expect(store.deletionStatus()).toBe('idle');
        expect(snackbar.open).not.toHaveBeenCalled();
      });

      it('should go back to idle without changes when the DELETE completes empty (401)', () => {
        loadAndFlush(FOUND_BODY);
        vi.spyOn(TestBed.inject(BusinessApiService), 'deleteClientBusiness').mockReturnValue(EMPTY);
        store.requestDeletion();
        store.confirmDeletion();

        expect(store.deletionStatus()).toBe('idle');
        expect(store.status()).toBe('loaded');
        expect(store.business()).toEqual({ name: 'Padaria Pão Quente' });
        expect(snackbar.open).not.toHaveBeenCalled();
      });

      it('should go back to idle without changes when the GET completes empty (401)', () => {
        startDeleting();
        vi.spyOn(TestBed.inject(BusinessApiService), 'getClientBusiness').mockReturnValue(EMPTY);
        flush(expectDelete(), DELETED_BODY);

        expect(store.deletionStatus()).toBe('idle');
        expect(store.status()).toBe('loaded');
        expect(store.business()).toEqual({ name: 'Padaria Pão Quente' });
        expect(snackbar.open).not.toHaveBeenCalled();
      });

      it('should redirect to /login without a DELETE when the session is gone', () => {
        loadAndFlush(FOUND_BODY);
        store.requestDeletion();
        TestBed.inject(AuthSessionService).clear();

        store.confirmDeletion();

        expect(redirect.redirectToLogin).toHaveBeenCalledTimes(1);
        httpTesting.expectNone({ method: 'DELETE' });
        expect(store.deletionStatus()).toBe('idle');
      });

      it('should allow a new attempt after a failure', () => {
        startDeleting();
        flush(expectDelete(), {}, 500);

        store.requestDeletion();
        store.confirmDeletion();
        flush(expectDelete(), DELETED_BODY);
        flush(expectGet(), NO_BUSINESS_BODY);
        expect(store.status()).toBe('empty');
      });

      it('should cancel the pending DELETE without a snackbar when destroyed', () => {
        startDeleting();
        const request = expectDelete();
        injector.destroy();
        injectorDestroyed = true;

        expect(request.cancelled).toBe(true);
        expect(snackbar.open).not.toHaveBeenCalled();
      });
    });
  });
});
