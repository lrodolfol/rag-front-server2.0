import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthRedirectService } from '../../../core/auth/auth-redirect.service';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { authTokenInterceptor } from '../../../core/auth/auth-token.interceptor';
import { API_BASE_URL } from '../../../core/config/api-base-url.token';
import { AUTH_API_URL } from '../../../core/config/auth-api-url.token';
import { FeedbackSnackbarService } from '../../../core/feedback/feedback-snackbar.service';
import { BusinessFormInput } from '../../business-form/models/business-form-input';
import { BUSINESS_EDIT_TIMEOUT_MS } from '../business-edit-content';
import { BusinessEditStore } from './business-edit.store';

const BASE_URL = 'http://api.test/api/v1';
const BUSINESS_URL = `${BASE_URL}/7/business`;
const VALID_SESSION = {
  accessToken: 'eyJhbGciOi.token.assinatura',
  tokenType: 'Bearer',
  expiresAt: '2999-01-01T00:00:00Z',
  clientId: 7,
};
const BUSINESS = {
  name: 'pet_amigo',
  description: null,
  email: 'atendimento@petamigo.com.br',
  telephone: '35995678901',
  address: 'avenida das acacias - 310',
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
};
const FOUND_BODY = {
  statusCode: 200,
  success: true,
  message: 'Negócio encontrado com sucesso.',
  data: { client: { id: 7 }, business: BUSINESS },
  error: null,
};
const NO_BUSINESS_BODY = { ...FOUND_BODY, data: { client: { id: 7 }, business: null } };
const UPDATED_BODY = { ...FOUND_BODY, message: 'Negócio atualizado com sucesso.', data: BUSINESS };
const INITIAL_VALUE = {
  name: 'pet_amigo',
  description: '',
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
  address: 'avenida das acacias - 310',
  email: 'atendimento@petamigo.com.br',
  telephone: '(35) 99567-8901',
};
const INPUT: BusinessFormInput = {
  name: 'Pet Amigo',
  description: null,
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
  address: 'avenida das acacias - 310',
  email: null,
  telephone: '35995678901',
};
const GENERIC_TEXT = 'Não foi possível atualizar seu negócio agora. Tente novamente em instantes.';
const INVALID_DATA_TEXT = 'Verifique os dados informados e tente novamente.';

describe('BusinessEditStore', () => {
  let httpTesting: HttpTestingController;
  let redirect: { redirectToLogin: ReturnType<typeof vi.fn>; signOut: ReturnType<typeof vi.fn> };
  let snackbar: { open: ReturnType<typeof vi.fn> };
  let navigate: ReturnType<typeof vi.spyOn>;
  let injector: EnvironmentInjector;
  let store: BusinessEditStore;
  let consoleSpies: ReturnType<typeof vi.spyOn>[];

  beforeEach(() => {
    sessionStorage.clear();
    redirect = { redirectToLogin: vi.fn(), signOut: vi.fn() };
    snackbar = { open: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE_URL },
        { provide: AUTH_API_URL, useValue: `${BASE_URL}/auth` },
        { provide: AuthRedirectService, useValue: redirect },
        { provide: FeedbackSnackbarService, useValue: snackbar },
      ],
    });
    TestBed.inject(AuthSessionService).save(VALID_SESSION);
    httpTesting = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    injector = createEnvironmentInjector([BusinessEditStore], TestBed.inject(EnvironmentInjector));
    store = injector.get(BusinessEditStore);
    consoleSpies = (['error', 'warn', 'log'] as const).map((method) =>
      vi.spyOn(console, method),
    );
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
    injector.destroy();
    httpTesting.verify({ ignoreCancelled: true });
    sessionStorage.clear();
  });

  function respond(method: 'GET' | 'PUT', body: object, status = 200): void {
    httpTesting
      .expectOne({ method, url: BUSINESS_URL })
      .flush(body, { status, statusText: status < 400 ? 'OK' : 'Erro' });
  }

  function loadAndRespond(body: object, status = 200): void {
    store.load();
    respond('GET', body, status);
  }

  function goReady(): void {
    loadAndRespond(FOUND_BODY);
    expect(store.status()).toBe('ready');
  }

  describe('load() — caminho feliz (US1)', () => {
    it('should start loading, without form, value nor failure', () => {
      expect(store.status()).toBe('loading');
      expect(store.showForm()).toBe(false);
      expect(store.initialValue()).toBeNull();
      expect(store.failureMessage()).toBeNull();
    });

    it('should GET with the session clientId and go to ready with the initial value', () => {
      goReady();
      expect(store.showForm()).toBe(true);
      expect(store.initialValue()).toEqual(INITIAL_VALUE);
    });

    it('should ignore load() once ready', () => {
      goReady();
      store.load();
      httpTesting.expectNone(BUSINESS_URL);
      expect(store.status()).toBe('ready');
    });
  });

  describe('load() — acesso e falhas (US4)', () => {
    for (const [label, body, status] of [
      ['data.business null', NO_BUSINESS_BODY, 200],
      ['404', { success: false, data: null }, 404],
    ] as const) {
      it(`should go to /dashboard without a snackbar on ${label}`, () => {
        loadAndRespond(body, status);
        expect(navigate).toHaveBeenCalledWith('/dashboard', { replaceUrl: true });
        expect(snackbar.open).not.toHaveBeenCalled();
        expect(store.showForm()).toBe(false);
      });
    }

    const failures: readonly [string, object, number][] = [
      ['an invalid envelope', { ...FOUND_BODY, success: false }, 200],
      ['a blank name', { ...FOUND_BODY, data: { business: { ...BUSINESS, name: ' ' } } }, 200],
      ['HTTP 500', {}, 500],
      ['HTTP 503', {}, 503],
    ];
    for (const [label, body, status] of failures) {
      it(`should go to load-failed on ${label}`, () => {
        loadAndRespond(body, status);
        expect(store.status()).toBe('load-failed');
        expect(store.showForm()).toBe(false);
      });
    }

    it('should go to load-failed on a network error', () => {
      store.load();
      httpTesting.expectOne(BUSINESS_URL).error(new ProgressEvent('error'), { status: 0 });
      expect(store.status()).toBe('load-failed');
    });

    it('should go to load-failed after 30 s without an answer', () => {
      vi.useFakeTimers();
      store.load();
      const request = httpTesting.expectOne(BUSINESS_URL);
      vi.advanceTimersByTime(BUSINESS_EDIT_TIMEOUT_MS - 1);
      expect(store.status()).toBe('loading');
      vi.advanceTimersByTime(1);
      expect(store.status()).toBe('load-failed');
      expect(request.cancelled).toBe(true);
    });

    it('should retry from load-failed', () => {
      loadAndRespond({}, 500);
      store.load();
      expect(store.status()).toBe('loading');
      respond('GET', FOUND_BODY);
      expect(store.status()).toBe('ready');
    });

    it('should send a single GET while one is in flight', () => {
      store.load();
      store.load();
      const requests = httpTesting.match(BUSINESS_URL);
      expect(requests.length).toBe(1);
      requests[0].flush(FOUND_BODY);
    });

    it('should redirect to /login without a request when the session is gone', () => {
      TestBed.inject(AuthSessionService).clear();
      store.load();
      expect(redirect.redirectToLogin).toHaveBeenCalledTimes(1);
      httpTesting.expectNone(BUSINESS_URL);
    });

    it('should release the lock on 401 (interceptor completes without emitting)', () => {
      loadAndRespond({}, 401);
      expect(redirect.redirectToLogin).toHaveBeenCalled();
      TestBed.inject(AuthSessionService).save(VALID_SESSION);
      store.load();
      respond('GET', FOUND_BODY);
      expect(store.status()).toBe('ready');
    });
  });

  describe('submit() — caminho feliz (US1)', () => {
    it('should PUT the complete mapped DTO while submitting', () => {
      goReady();
      store.submit(INPUT);
      expect(store.status()).toBe('submitting');
      expect(store.isSubmitting()).toBe(true);
      expect(store.showForm()).toBe(true);

      const request = httpTesting.expectOne({ method: 'PUT', url: BUSINESS_URL });
      expect(request.request.body).toEqual({
        name: 'Pet Amigo',
        descricao: null,
        email: null,
        address: 'avenida das acacias - 310',
        telephone: '35995678901',
        detalhes: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
      });
      request.flush(UPDATED_BODY);
    });

    it('should go to /dashboard with the success snackbar after 2xx', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', UPDATED_BODY);
      expect(navigate).toHaveBeenCalledWith('/dashboard', { replaceUrl: true });
      expect(snackbar.open).toHaveBeenCalledWith(
        'Negócio atualizado com sucesso.',
        'success',
        'Fechar',
      );
    });

    it('should send a single PUT on double submit', () => {
      goReady();
      store.submit(INPUT);
      store.submit(INPUT);
      const requests = httpTesting.match({ method: 'PUT', url: BUSINESS_URL });
      expect(requests.length).toBe(1);
      requests[0].flush(UPDATED_BODY);
    });

    it('should ignore submit() before the business is loaded', () => {
      store.submit(INPUT);
      httpTesting.expectNone({ method: 'PUT', url: BUSINESS_URL });
    });

    it('should never change the initial value', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', {}, 500);
      expect(store.initialValue()).toEqual(INITIAL_VALUE);
    });
  });

  describe('submit() — falhas (US5)', () => {
    for (const status of [400, 422]) {
      it(`should ask to review the data on ${status}`, () => {
        goReady();
        store.submit(INPUT);
        respond('PUT', { message: 'Detalhe técnico', error: { errors: { descricao: ['x'] } } }, status);
        expect(store.status()).toBe('submit-failed');
        expect(store.failureMessage()).toBe(INVALID_DATA_TEXT);
      });
    }

    it('should fail generically on 500 and on a network error', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', { message: 'Erro interno' }, 500);
      expect(store.failureMessage()).toBe(GENERIC_TEXT);

      store.submit(INPUT);
      httpTesting
        .expectOne({ method: 'PUT', url: BUSINESS_URL })
        .error(new ProgressEvent('error'), { status: 0 });
      expect(store.status()).toBe('submit-failed');
      expect(store.failureMessage()).toBe(GENERIC_TEXT);
    });

    it('should fail generically on 2xx with success false', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', { ...UPDATED_BODY, success: false });
      expect(store.status()).toBe('submit-failed');
      expect(store.failureMessage()).toBe(GENERIC_TEXT);
      expect(navigate).not.toHaveBeenCalled();
    });

    it('should fail generically after 30 s without an answer', () => {
      goReady();
      vi.useFakeTimers();
      store.submit(INPUT);
      const request = httpTesting.expectOne({ method: 'PUT', url: BUSINESS_URL });
      vi.advanceTimersByTime(BUSINESS_EDIT_TIMEOUT_MS);
      expect(store.status()).toBe('submit-failed');
      expect(store.failureMessage()).toBe(GENERIC_TEXT);
      expect(request.cancelled).toBe(true);
    });

    it('should warn and go to /dashboard on 404', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', { message: 'Não há negócio cadastrado para este cliente.' }, 404);
      expect(navigate).toHaveBeenCalledWith('/dashboard', { replaceUrl: true });
      expect(snackbar.open).toHaveBeenCalledWith(
        'Seu negócio não foi encontrado.',
        'warning',
        'Fechar',
      );
      expect(store.failureMessage()).toBeNull();
    });

    it('should accept a new submit after a failure and clear the message', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', {}, 500);
      expect(store.failureMessage()).toBe(GENERIC_TEXT);

      store.submit(INPUT);
      expect(store.status()).toBe('submitting');
      expect(store.failureMessage()).toBeNull();
      respond('PUT', UPDATED_BODY);
    });

    it('should release the lock and leave submitting on 401', () => {
      goReady();
      store.submit(INPUT);
      respond('PUT', {}, 401);
      expect(redirect.redirectToLogin).toHaveBeenCalled();
      expect(store.status()).not.toBe('submitting');
      expect(store.isSubmitting()).toBe(false);
    });
  });
});
