import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { authTokenInterceptor } from '../../core/auth/auth-token.interceptor';
import { API_BASE_URL } from '../../core/config/api-base-url.token';
import { AUTH_API_URL } from '../../core/config/auth-api-url.token';
import { AppPaths } from '../../core/routing/app-paths';
import { EMAIL_CONFIRMATION_REDIRECT_DELAY_MS } from './email-confirmation-content';
import { EmailConfirmationPage } from './email-confirmation-page';

const API_URL = 'http://api.test/api/v1';
const CLIENT_HASH = 'Uk3zq5g0UsLHl7rhilhDbw';
const KEY_HASH = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';
const CONFIRMATION_URL = `${API_URL}/client/${CLIENT_HASH}/confirmation-register/${KEY_HASH}`;
const PAGE_URL = `/${CLIENT_HASH}/confirmation-register/${KEY_HASH}`;
const CONFIRMED_MESSAGE = 'E-mail confirmado. Sua conta está ativa.';

function body(status: string, message: string): object {
  return { statusCode: 200, success: true, message, data: { status }, error: null };
}

@Component({ template: '<p>stub</p>' })
class Stub {}

describe('EmailConfirmationPage', () => {
  let harness: RouterTestingHarness;
  let httpTesting: HttpTestingController;
  let consoleSpies: ReturnType<typeof vi.spyOn>[];

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [MatIconTestingModule],
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', component: Stub },
          { path: AppPaths.login, component: Stub },
          { path: AppPaths.emailConfirmation, component: EmailConfirmationPage },
          { path: AppPaths.incompleteEmailConfirmation, component: EmailConfirmationPage },
        ]),
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: API_URL },
        { provide: AUTH_API_URL, useValue: `${API_URL}/auth` },
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    consoleSpies = (['error', 'warn', 'log'] as const).map((method) => vi.spyOn(console, method));
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
    httpTesting.verify();
  });

  async function openAndGetRequest(): Promise<TestRequest> {
    await harness.navigateByUrl(PAGE_URL);
    return httpTesting.expectOne(CONFIRMATION_URL);
  }

  function element(): HTMLElement {
    return harness.routeNativeElement as HTMLElement;
  }

  function text(selector: string): string {
    return element().querySelector(selector)?.textContent?.trim() ?? '';
  }

  function control(label: string): HTMLElement | undefined {
    return Array.from(element().querySelectorAll<HTMLElement>('main button, main a')).find(
      (candidate) => candidate.textContent?.trim() === label,
    );
  }

  function expectNoSecrets(): void {
    for (const secret of [CLIENT_HASH, KEY_HASH]) {
      expect(element().innerHTML).not.toContain(secret);
      expect(document.title).not.toContain(secret);
    }
  }

  describe('confirmation success', () => {
    it('should confirm on open, showing a spinner with a visible text', async () => {
      const request = await openAndGetRequest();

      expect(request.request.method).toBe('GET');
      expect(text('[role="status"]')).toContain('Confirmando seu e-mail…');
      expect(element().querySelector('mat-progress-spinner')).not.toBeNull();
      expectNoSecrets();
      request.flush(body('confirmed', CONFIRMED_MESSAGE));
    });

    it('should show the success state without exposing the link values', async () => {
      (await openAndGetRequest()).flush(body('confirmed', CONFIRMED_MESSAGE));
      await harness.fixture.whenStable();

      expect(text('h1')).toBe('E-mail confirmado');
      expect(text('[role="status"]')).toContain(CONFIRMED_MESSAGE);
      expect(element().textContent).toContain('Você será levado ao login em instantes.');
      expect(control('Ir para o login')).toBeDefined();
      expectNoSecrets();
    });

    it('should go to the login at once by the button, without navigating again', async () => {
      const request = await openAndGetRequest();
      vi.useFakeTimers();
      request.flush(body('confirmed', CONFIRMED_MESSAGE));
      harness.detectChanges();
      const router = TestBed.inject(Router);
      const navigate = vi.spyOn(router, 'navigateByUrl');

      control('Ir para o login')?.click();
      await vi.advanceTimersByTimeAsync(0);
      expect(router.url).toBe('/login');
      await vi.advanceTimersByTimeAsync(EMAIL_CONFIRMATION_REDIRECT_DELAY_MS);

      expect(navigate).toHaveBeenCalledTimes(1);
    });
  });

  describe('confirmation not possible', () => {
    async function answer(status: number, responseBody: object | null): Promise<void> {
      (await openAndGetRequest()).flush(responseBody, { status, statusText: 'Status' });
      await harness.fixture.whenStable();
    }

    function expectHomeLink(): void {
      expect(control('Voltar para o início')?.getAttribute('href')).toBe('/');
    }

    it('should explain an incomplete link without calling the service', async () => {
      await harness.navigateByUrl(`/${CLIENT_HASH}/confirmation-register`);

      expect(text('[role="alert"]')).toContain(
        'Link de confirmação inválido. Verifique se você copiou o link completo do e-mail.',
      );
      expect(control('Ir para o login')).toBeDefined();
      expectHomeLink();
      expectNoSecrets();
    });

    it('should show an invalid link with login and home, without retry', async () => {
      await answer(400, { success: false, message: 'Link recusado.', data: null });

      expect(text('h1')).toBe('Link inválido');
      expect(text('[role="alert"]')).toContain('Link recusado.');
      expect(control('Ir para o login')).toBeDefined();
      expect(control('Tentar novamente')).toBeUndefined();
      expectHomeLink();
      expectNoSecrets();
    });

    it('should show an already confirmed e-mail without redirecting by itself', async () => {
      const request = await openAndGetRequest();
      vi.useFakeTimers();
      request.flush(body('alreadyConfirmed', 'Já confirmado.'));
      harness.detectChanges();
      await vi.advanceTimersByTimeAsync(EMAIL_CONFIRMATION_REDIRECT_DELAY_MS);

      expect(TestBed.inject(Router).url).toBe(PAGE_URL);
      expect(text('h1')).toBe('E-mail já confirmado');
      expect(text('[role="status"]')).toContain('Já confirmado.');
      expect(control('Ir para o login')).toBeDefined();
      expectHomeLink();
      expectNoSecrets();
    });

    it('should offer a single new attempt when unavailable', async () => {
      await answer(503, null);

      expect(text('h1')).toBe('Serviço indisponível');
      expect(text('[role="alert"]')).toContain(
        'Não foi possível confirmar seu e-mail agora. Tente novamente em instantes.',
      );
      expectHomeLink();
      expectNoSecrets();

      control('Tentar novamente')?.click();
      harness.detectChanges();

      expect(text('[role="status"]')).toContain('Confirmando seu e-mail…');
      expect(element().querySelector('mat-progress-spinner')).not.toBeNull();
      expect(control('Tentar novamente')).toBeUndefined();
      httpTesting.expectOne(CONFIRMATION_URL).flush(body('alreadyConfirmed', 'Já confirmado.'));
      await harness.fixture.whenStable();
      expect(text('h1')).toBe('E-mail já confirmado');
    });
  });
});
