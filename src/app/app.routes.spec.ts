import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideLocationMocks, SpyLocation } from '@angular/common/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AUTH_SESSION_STORAGE_KEY, AuthSessionService } from './core/auth/auth-session.service';
import { API_BASE_URL } from './core/config/api-base-url.token';
import { AUTH_API_URL } from './core/config/auth-api-url.token';
import { CHAT_API_URL } from './core/config/chat-api-url.token';

describe('app routes', () => {
  let harness: RouterTestingHarness;

  // Pré-carrega os chunks lazy para que o primeiro teste não estoure o timeout em execução a frio.
  beforeAll(async () => {
    await import('./features/chatbot/chatbot-page');
    await import('./features/register/register-page');
    await import('./features/login/login-page');
    await import('./features/dashboard/dashboard-page');
    await import('./features/business-registration/business-registration-page');
    await import('./features/business-edit/business-edit-page');
    await import('./features/email-confirmation/email-confirmation-page');
    await import('./features/password-recovery/request/password-recovery-page');
    await import('./features/password-recovery/reset/password-reset-page');
  }, 30000);

  beforeEach(async () => {
    sessionStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    TestBed.configureTestingModule({
      imports: [MatIconTestingModule],
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideLocationMocks(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CHAT_API_URL, useValue: 'http://test/chat' },
        { provide: AUTH_API_URL, useValue: 'http://test/api/v1/auth' },
        { provide: API_BASE_URL, useValue: 'http://test/api/v1' },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  function saveValidSession(): void {
    TestBed.inject(AuthSessionService).save({
      accessToken: 'eyJhbGciOi.token.assinatura',
      tokenType: 'Bearer',
      expiresAt: '2999-01-01T00:00:00Z',
      clientId: 42,
    });
  }

  function currentUrl(): string {
    return TestBed.inject(Router).url;
  }

  function routeTag(): string | undefined {
    return harness.routeNativeElement?.tagName.toLowerCase();
  }

  describe('protected routes', () => {
    const deniedSessions: readonly [string, string | null][] = [
      ['without a session', null],
      [
        'with an expired session',
        JSON.stringify({
          accessToken: 't',
          tokenType: 'Bearer',
          expiresAt: '2000-01-01T00:00:00Z',
          clientId: 42,
        }),
      ],
      ['with a malformed session', '{não é json'],
    ];

    for (const [label, stored] of deniedSessions) {
      it(`should send /dashboard to /login ${label} (FR-001–003)`, async () => {
        if (stored !== null) {
          sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, stored);
        }
        await harness.navigateByUrl('/dashboard');
        expect(currentUrl()).toBe('/login');
        expect(routeTag()).toBe('app-login-page');
        expect(
          (harness.fixture.nativeElement as HTMLElement).querySelector('app-dashboard-page'),
        ).toBeNull();
        expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
      });
    }

    it('should open the client area at /dashboard with a valid session', async () => {
      saveValidSession();
      await harness.navigateByUrl('/dashboard');
      expect(routeTag()).toBe('app-dashboard-page');
      expect(TestBed.inject(Title).getTitle()).toBe('Meus negócios — recomenda eu!');
    });

    it('should redirect /excluir-negocio to /dashboard with a valid session', async () => {
      saveValidSession();
      await harness.navigateByUrl('/excluir-negocio');
      expect(currentUrl()).toBe('/dashboard');
      expect(routeTag()).toBe('app-dashboard-page');
    });

    it('should send /excluir-negocio to /login without a session', async () => {
      await harness.navigateByUrl('/excluir-negocio');
      expect(currentUrl()).toBe('/login');
      expect(routeTag()).toBe('app-login-page');
    });
  });

  describe('business edit (/dashboard/edit)', () => {
    const deniedSessions: readonly [string, string | null][] = [
      ['without a session', null],
      [
        'with an expired session',
        JSON.stringify({
          accessToken: 't',
          tokenType: 'Bearer',
          expiresAt: '2000-01-01T00:00:00Z',
          clientId: 42,
        }),
      ],
      ['with a malformed session', '{não é json'],
    ];

    for (const [label, stored] of deniedSessions) {
      it(`should send /dashboard/edit to /login ${label}`, async () => {
        if (stored !== null) {
          sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, stored);
        }
        await harness.navigateByUrl('/dashboard/edit');
        expect(currentUrl()).toBe('/login');
        expect(routeTag()).toBe('app-login-page');
        expect(
          (harness.fixture.nativeElement as HTMLElement).querySelector('app-business-edit-page'),
        ).toBeNull();
        expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
      });
    }

    it('should open the edit page with a valid session and set the title', async () => {
      saveValidSession();
      await harness.navigateByUrl('/dashboard/edit');
      expect(routeTag()).toBe('app-business-edit-page');
      expect(routeHeading()).toBe('Editar negócio');
      expect(TestBed.inject(Title).getTitle()).toBe('Editar negócio — recomenda eu!');
    });

    it('should redirect /editar-negocio to /dashboard/edit', async () => {
      saveValidSession();
      await harness.navigateByUrl('/editar-negocio');
      expect(currentUrl()).toBe('/dashboard/edit');
      expect(routeTag()).toBe('app-business-edit-page');
    });

    it('should send /editar-negocio to /login without a session', async () => {
      await harness.navigateByUrl('/editar-negocio');
      expect(currentUrl()).toBe('/login');
      expect(routeTag()).toBe('app-login-page');
    });
  });

  describe('guest-only routes (/login, /register) with a valid session', () => {
    const guestOnly: readonly [string, string][] = [
      ['/login', 'app-login-page'],
      ['/register', 'app-register-page'],
    ];

    for (const [path, tag] of guestOnly) {
      it(`should send ${path} to /dashboard with a valid session (FR-001–003)`, async () => {
        saveValidSession();
        await harness.navigateByUrl(path);
        expect(currentUrl()).toBe('/dashboard');
        expect(routeTag()).toBe('app-dashboard-page');
        expect((harness.fixture.nativeElement as HTMLElement).querySelector(tag)).toBeNull();
      });
    }

    it('should not reopen the form with the back button after the redirect (FR-006)', async () => {
      TestBed.inject(Router).setUpLocationChangeListener();
      await harness.navigateByUrl('/chatbot');
      saveValidSession();
      await harness.navigateByUrl('/login');
      expect(currentUrl()).toBe('/dashboard');

      (TestBed.inject(Location) as SpyLocation).back();
      await new Promise((resolve) => setTimeout(resolve));
      await harness.fixture.whenStable();
      expect(currentUrl()).toBe('/chatbot');
      expect(
        (harness.fixture.nativeElement as HTMLElement).querySelector('app-login-page'),
      ).toBeNull();
    });
  });

  describe('guest-only routes (/login, /register) without an active session', () => {
    const deniedSessions: readonly [string, string | null][] = [
      ['without a session', null],
      [
        'with an expired session',
        JSON.stringify({
          accessToken: 't',
          tokenType: 'Bearer',
          expiresAt: '2000-01-01T00:00:00Z',
          clientId: 42,
        }),
      ],
      ['with a malformed session', '{não é json'],
    ];
    const guestOnly: readonly [string, string][] = [
      ['/login', 'app-login-page'],
      ['/register', 'app-register-page'],
    ];

    for (const [label, stored] of deniedSessions) {
      for (const [path, tag] of guestOnly) {
        it(`should open ${path} ${label} (FR-004)`, async () => {
          if (stored !== null) {
            sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, stored);
          }
          await harness.navigateByUrl(path);
          expect(currentUrl()).toBe(path);
          expect(routeTag()).toBe(tag);
          expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
        });
      }
    }

    it('should not loop between /login and /dashboard with an expired session (SC-003)', async () => {
      sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, deniedSessions[1][1] as string);
      await harness.navigateByUrl('/dashboard');
      expect(currentUrl()).toBe('/login');
      expect(routeTag()).toBe('app-login-page');
    });
  });

  describe('critical flow: login → dashboard → sign out (FR-017, SC-004)', () => {
    async function settleNavigation(): Promise<void> {
      await new Promise((resolve) => setTimeout(resolve));
      await harness.fixture.whenStable();
    }

    it('should never reach /dashboard again after "Sair", by back button or by URL', async () => {
      // No app real isso ocorre no bootstrap; no TestBed o router precisa ouvir o "voltar" explicitamente.
      TestBed.inject(Router).setUpLocationChangeListener();
      saveValidSession();
      await harness.navigateByUrl('/dashboard');
      await harness.navigateByUrl('/chatbot');
      await harness.navigateByUrl('/dashboard');
      expect(routeTag()).toBe('app-dashboard-page');

      const signOut = Array.from(
        harness.routeNativeElement?.querySelectorAll<HTMLButtonElement>('button') ?? [],
      ).find((button) => button.textContent?.trim() === 'Sair');
      signOut?.click();
      await settleNavigation();
      expect(currentUrl()).toBe('/');
      expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();

      // "Sair" substituiu a entrada atual: voltar duas vezes alcança a /dashboard anterior.
      const location = TestBed.inject(Location) as SpyLocation;
      location.back();
      await settleNavigation();
      expect(currentUrl()).toBe('/chatbot');
      location.back();
      await settleNavigation();
      expect(currentUrl()).toBe('/login');
      expect(
        (harness.fixture.nativeElement as HTMLElement).querySelector('app-dashboard-page'),
      ).toBeNull();

      await harness.navigateByUrl('/dashboard');
      expect(currentUrl()).toBe('/login');
    });
  });

  describe('email confirmation (public link)', () => {
    const clientHash = 'Uk3zq5g0UsLHl7rhilhDbw';
    const keyHash = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';
    const pageUrl = `/${clientHash}/confirmation-register/${keyHash}`;
    const apiUrl = `http://test/api/v1/client/${clientHash}/confirmation-register/${keyHash}`;
    const confirmedBody = { success: true, message: 'Ok.', data: { status: 'confirmed' } };

    afterEach(() => {
      vi.useRealTimers();
    });

    async function confirmAndWaitForRedirect(): Promise<void> {
      const httpTesting = TestBed.inject(HttpTestingController);
      await harness.navigateByUrl(pageUrl);
      const request = httpTesting.expectOne(apiUrl);
      expect(request.request.headers.has('Authorization')).toBe(false);
      vi.useFakeTimers();
      request.flush(confirmedBody);
      await vi.advanceTimersByTimeAsync(3_000);
      // Esvazia o que o agendador do Angular deixou nos timers falsos antes de trocá-los.
      await vi.runOnlyPendingTimersAsync();
      vi.useRealTimers();
      // Sem `whenStable`: no destino, o dashboard deixa a própria requisição pendente.
      await new Promise((resolve) => setTimeout(resolve));
    }

    async function goBack(): Promise<void> {
      (TestBed.inject(Location) as SpyLocation).back();
      await new Promise((resolve) => setTimeout(resolve));
    }

    it('should open the page without a session and set the title', async () => {
      await harness.navigateByUrl(pageUrl);

      expect(currentUrl()).toBe(pageUrl);
      expect(routeTag()).toBe('app-email-confirmation-page');
      expect(TestBed.inject(Title).getTitle()).toBe('Confirmar e-mail — recomenda eu!');
      TestBed.inject(HttpTestingController).expectOne(apiUrl).flush(confirmedBody);
    });

    for (const [label, hasSession, destination] of [
      ['without a session to /login', false, '/login'],
      ['with a session to /dashboard', true, '/dashboard'],
    ] as const) {
      it(`should redirect ${label} and not come back (FR-007)`, async () => {
        TestBed.inject(Router).setUpLocationChangeListener();
        await harness.navigateByUrl('/chatbot');
        if (hasSession) {
          saveValidSession();
        }

        await confirmAndWaitForRedirect();
        expect(currentUrl()).toBe(destination);

        await goBack();
        expect(currentUrl()).toBe('/chatbot');
        TestBed.inject(HttpTestingController).expectNone(apiUrl);
      });
    }
  });

  describe('email confirmation failures', () => {
    const clientHash = 'Uk3zq5g0UsLHl7rhilhDbw';
    const keyHash = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';
    const pageUrl = `/${clientHash}/confirmation-register/${keyHash}`;
    const apiUrl = `http://test/api/v1/client/${clientHash}/confirmation-register/${keyHash}`;

    it('should explain a cut link without calling the service (FR-003)', async () => {
      await harness.navigateByUrl(`/${clientHash}/confirmation-register`);

      expect(routeTag()).toBe('app-email-confirmation-page');
      expect(harness.routeNativeElement?.textContent).toContain(
        'Verifique se você copiou o link completo do e-mail.',
      );
      TestBed.inject(HttpTestingController).expectNone((request) =>
        request.url.includes('confirmation-register'),
      );
    });

    it('should not come back after leaving through "Voltar para o início" (FR-013)', async () => {
      TestBed.inject(Router).setUpLocationChangeListener();
      await harness.navigateByUrl('/chatbot');
      await harness.navigateByUrl(pageUrl);
      const httpTesting = TestBed.inject(HttpTestingController);
      httpTesting.expectOne(apiUrl).flush(null, { status: 400, statusText: 'Bad Request' });
      await harness.fixture.whenStable();

      findLink('Voltar para o início')?.click();
      await harness.fixture.whenStable();
      expect(currentUrl()).toBe('/');

      (TestBed.inject(Location) as SpyLocation).back();
      await new Promise((resolve) => setTimeout(resolve));
      await harness.fixture.whenStable();
      expect(currentUrl()).toBe('/chatbot');
      httpTesting.expectNone(apiUrl);
    });
  });

  describe('password recovery request (/forgot-password)', () => {
    it('should open without a session and set the title', async () => {
      await harness.navigateByUrl('/forgot-password');

      expect(routeTag()).toBe('app-password-recovery-page');
      expect(TestBed.inject(Title).getTitle()).toBe('Recuperar senha — recomenda eu!');
    });

    it('should send a logged-in client to /dashboard', async () => {
      saveValidSession();
      await harness.navigateByUrl('/forgot-password');

      expect(currentUrl()).toBe('/dashboard');
    });

    it('should be reached from "Esqueci minha senha" on /login', async () => {
      await harness.navigateByUrl('/login');

      findLink('Esqueci minha senha')?.click();
      await harness.fixture.whenStable();

      expect(currentUrl()).toBe('/forgot-password');
    });
  });

  describe('password reset (e-mail link)', () => {
    const clientHash = 'Uk3zq5g0UsLHl7rhilhDbw';
    const keyHash = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';
    const linkUrl = `/${clientHash}/pass-recuvery/${keyHash}`;
    const apiUrl = `http://test/api/v1/client/${clientHash}/pass-recuvery/${keyHash}`;

    afterEach(() => {
      vi.useRealTimers();
    });

    async function settleNavigation(): Promise<void> {
      await new Promise((resolve) => setTimeout(resolve));
      await harness.fixture.whenStable();
    }

    function expectNoSecretsInHistory(): void {
      const location = TestBed.inject(Location) as SpyLocation;
      for (const url of [location.path(), ...location.urlChanges]) {
        expect(url).not.toContain(clientHash);
        expect(url).not.toContain(keyHash);
      }
    }

    function expectNoResetRequest(): void {
      TestBed.inject(HttpTestingController).expectNone((request) =>
        request.url.includes('pass-recuvery'),
      );
    }

    async function submitNewPassword(): Promise<void> {
      const inputs = harness.routeNativeElement?.querySelectorAll<HTMLInputElement>('input') ?? [];
      for (const field of Array.from(inputs)) {
        field.value = 'NovaSenha123';
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
      harness.routeNativeElement?.querySelector('form')?.dispatchEvent(new Event('submit'));
      harness.detectChanges();
    }

    for (const [label, hasSession] of [
      ['without a session', false],
      ['with a session', true],
    ] as const) {
      it(`should open /reset-password from the link ${label}`, async () => {
        if (hasSession) {
          saveValidSession();
        }
        await harness.navigateByUrl(linkUrl);

        expect(currentUrl()).toBe('/reset-password');
        expect(routeTag()).toBe('app-password-reset-page');
        expect(harness.routeNativeElement?.querySelector('form')).not.toBeNull();
        expect(TestBed.inject(Title).getTitle()).toBe('Redefinir senha — recomenda eu!');
        expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY) !== null).toBe(hasSession);
        expectNoResetRequest();
      });
    }

    it('should keep the link out of the address on the first load', async () => {
      const location = TestBed.inject(Location) as SpyLocation;
      location.setInitialPath(linkUrl);

      TestBed.inject(Router).initialNavigation();
      await settleNavigation();

      expect(currentUrl()).toBe('/reset-password');
      expect(location.path()).toBe('/reset-password');
      expectNoSecretsInHistory();
    });

    it('should keep the link out of the history on internal navigation', async () => {
      TestBed.inject(Router).setUpLocationChangeListener();
      await harness.navigateByUrl('/chatbot');
      await harness.navigateByUrl(linkUrl);
      expectNoSecretsInHistory();

      (TestBed.inject(Location) as SpyLocation).back();
      await settleNavigation();
      expect(currentUrl()).toBe('/chatbot');
    });

    it('should reset the password, end the session and reach /login', async () => {
      TestBed.inject(Router).setUpLocationChangeListener();
      await harness.navigateByUrl('/chatbot');
      saveValidSession();
      await harness.navigateByUrl(linkUrl);
      const httpTesting = TestBed.inject(HttpTestingController);

      await submitNewPassword();
      const request = httpTesting.expectOne(apiUrl);
      expect(request.request.method).toBe('PUT');
      expect(request.request.headers.has('Authorization')).toBe(false);

      vi.useFakeTimers();
      request.flush({ success: true, message: 'Ok.' });
      expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
      await vi.advanceTimersByTimeAsync(3_000);
      await vi.runOnlyPendingTimersAsync();
      vi.useRealTimers();
      await settleNavigation();
      expect(currentUrl()).toBe('/login');

      (TestBed.inject(Location) as SpyLocation).back();
      await settleNavigation();
      expect(currentUrl()).toBe('/chatbot');
      expectNoResetRequest();
    });

    for (const [label, url] of [
      ['a cut link', `/${clientHash}/pass-recuvery`],
      ['a malformed link', `/a.b/pass-recuvery/${keyHash}`],
      ['a direct visit', '/reset-password'],
    ] as const) {
      it(`should explain ${label} without calling the service`, async () => {
        await harness.navigateByUrl(url);

        expect(currentUrl()).toBe('/reset-password');
        expect(harness.routeNativeElement?.textContent).toContain('Link inválido');
        expect(harness.routeNativeElement?.querySelector('form')).toBeNull();
        expectNoResetRequest();
      });
    }

    for (const [label, hasSession, destination] of [
      ['to /forgot-password', false, '/forgot-password'],
      ['to /dashboard with a session', true, '/dashboard'],
    ] as const) {
      it(`should lead from an expired link ${label}`, async () => {
        if (hasSession) {
          saveValidSession();
        }
        await harness.navigateByUrl(linkUrl);
        await submitNewPassword();
        TestBed.inject(HttpTestingController)
          .expectOne(apiUrl)
          .flush(
            { success: false, message: 'O link expirou.' },
            { status: 410, statusText: 'Gone' },
          );
        await harness.fixture.whenStable();

        expect(harness.routeNativeElement?.textContent).toContain('O link expirou.');
        expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY) !== null).toBe(hasSession);

        findLink('pedir um novo link')?.click();
        // Sem `whenStable`: no destino, o dashboard deixa a própria requisição pendente.
        await new Promise((resolve) => setTimeout(resolve));
        await new Promise((resolve) => setTimeout(resolve));
        expect(currentUrl()).toBe(destination);
      });
    }
  });

  function routeHeading(): string | undefined {
    return harness.routeNativeElement?.querySelector('h1')?.textContent?.trim();
  }

  it('should render the landing page at the root', async () => {
    await harness.navigateByUrl('/');
    expect(harness.routeNativeElement?.tagName.toLowerCase()).toBe('app-landing-page');
    expect(TestBed.inject(Title).getTitle()).toBe('recomenda eu! — diretório local com IA');
  });

  describe('business registration (/dashboard/new)', () => {
    const deniedSessions: readonly [string, string | null][] = [
      ['without a session', null],
      [
        'with an expired session',
        JSON.stringify({
          accessToken: 't',
          tokenType: 'Bearer',
          expiresAt: '2000-01-01T00:00:00Z',
          clientId: 42,
        }),
      ],
      ['with a malformed session', '{não é json'],
    ];

    for (const [label, stored] of deniedSessions) {
      it(`should send /dashboard/new to /login ${label}`, async () => {
        if (stored !== null) {
          sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, stored);
        }
        await harness.navigateByUrl('/dashboard/new');
        expect(currentUrl()).toBe('/login');
        expect(routeTag()).toBe('app-login-page');
        expect(
          (harness.fixture.nativeElement as HTMLElement).querySelector(
            'app-business-registration-page',
          ),
        ).toBeNull();
        expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
      });
    }

    it('should open the registration page with a valid session and set the title', async () => {
      saveValidSession();
      await harness.navigateByUrl('/dashboard/new');
      expect(routeTag()).toBe('app-business-registration-page');
      expect(routeHeading()).toBe('Novo negócio');
      expect(TestBed.inject(Title).getTitle()).toBe('Novo negócio — recomenda eu!');
    });

    it('should redirect /cadastrar-negocio to /dashboard/new', async () => {
      saveValidSession();
      await harness.navigateByUrl('/cadastrar-negocio');
      expect(currentUrl()).toBe('/dashboard/new');
      expect(routeTag()).toBe('app-business-registration-page');
    });

    it('should send /cadastrar-negocio to /login without a session', async () => {
      await harness.navigateByUrl('/cadastrar-negocio');
      expect(currentUrl()).toBe('/login');
      expect(routeTag()).toBe('app-login-page');
    });
  });

  it('should render the chatbot page at /chatbot (FR-001)', async () => {
    await harness.navigateByUrl('/chatbot');
    expect(harness.routeNativeElement?.tagName.toLowerCase()).toBe('app-chatbot-page');
    expect(harness.routeNativeElement?.querySelector('app-chat-window')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('Chatbot — recomenda eu!');
  });

  function findLink(text: string): HTMLAnchorElement | undefined {
    return Array.from(
      harness.routeNativeElement?.querySelectorAll<HTMLAnchorElement>('a') ?? [],
    ).find((candidate) => candidate.textContent?.includes(text));
  }

  it('should lazy load the register page at /register (FR-003)', async () => {
    await harness.navigateByUrl('/register');
    expect(harness.routeNativeElement?.tagName.toLowerCase()).toBe('app-register-page');
    expect(harness.routeNativeElement?.querySelector('app-register-form')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('Cadastro — recomenda eu!');
  });

  it('should open /register from the landing "registrar" link', async () => {
    await harness.navigateByUrl('/');
    findLink('registrar')?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/register');
  });

  it('should go back home from /register through "início"', async () => {
    await harness.navigateByUrl('/register');
    findLink('início')?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('should lazy load the login page at /login (FR-003)', async () => {
    await harness.navigateByUrl('/login');
    expect(harness.routeNativeElement?.tagName.toLowerCase()).toBe('app-login-page');
    expect(harness.routeNativeElement?.querySelector('app-login-form')).not.toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('Login — recomenda eu!');
  });

  it('should open /login from the landing "login" link', async () => {
    await harness.navigateByUrl('/');
    findLink('login')?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/login');
  });

  it('should go back home from /login through "início"', async () => {
    await harness.navigateByUrl('/login');
    findLink('início')?.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  for (const trigger of ['testar chatbot', 'testar o chat online', 'testar agora']) {
    it(`should open the working chatbot from the landing "${trigger}" link (FR-025)`, async () => {
      await harness.navigateByUrl('/');
      const link = Array.from(
        harness.routeNativeElement?.querySelectorAll<HTMLAnchorElement>('a') ?? [],
      ).find((candidate) => candidate.textContent?.includes(trigger));
      expect(link).toBeDefined();
      link?.click();
      await harness.fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/chatbot');
      expect(harness.routeNativeElement?.querySelector('app-chat-window')).not.toBeNull();
    });
  }
});
