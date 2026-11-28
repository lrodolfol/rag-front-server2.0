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
import {
  AUTH_SESSION_STORAGE_KEY,
  AuthSessionService,
} from '../../core/auth/auth-session.service';
import { authTokenInterceptor } from '../../core/auth/auth-token.interceptor';
import { API_BASE_URL } from '../../core/config/api-base-url.token';
import { AUTH_API_URL } from '../../core/config/auth-api-url.token';
import { BusinessEditPage } from './business-edit-page';

const BASE_URL = 'http://api.test/api/v1';
const BUSINESS_URL = `${BASE_URL}/7/business`;
const TOKEN = 'eyJhbGciOi.token.assinatura';
const VALID_SESSION = {
  accessToken: TOKEN,
  tokenType: 'Bearer',
  expiresAt: '2999-01-01T00:00:00Z',
  clientId: 7,
};
const BUSINESS = {
  name: 'pet_amigo',
  description: 'pet do shop e cuidados para petizinhos',
  email: null,
  telephone: '35995678901',
  address: 'avenida das acacias - 310',
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
  createdAt: '2026-11-01T14:32:10+00:00',
  updatedAt: '2026-11-20T09:15:44+00:00',
};
const FOUND_BODY = {
  statusCode: 200,
  success: true,
  message: 'Negócio encontrado com sucesso.',
  data: { client: { id: 7 }, business: BUSINESS },
  error: null,
};
const UPDATED_BODY = { ...FOUND_BODY, message: 'Negócio atualizado com sucesso.', data: BUSINESS };
const LOAD_ERROR = 'Não foi possível carregar seus dados agora. Tente novamente em instantes.';
const SERVICE_MESSAGE = 'Mensagem técnica do serviço';

@Component({ template: '<p>stub</p>' })
class Stub {}

describe('BusinessEditPage', () => {
  let harness: RouterTestingHarness;
  let element: HTMLElement;
  let httpTesting: HttpTestingController;
  let consoleSpies: ReturnType<typeof vi.spyOn>[];

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [MatIconTestingModule],
      providers: [
        provideRouter([
          { path: '', component: Stub },
          { path: 'login', component: Stub },
          { path: 'chatbot', component: Stub },
          { path: 'dashboard', component: Stub },
          { path: 'dashboard/edit', component: BusinessEditPage },
        ]),
        provideHttpClient(withInterceptors([authTokenInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: BASE_URL },
        { provide: AUTH_API_URL, useValue: `${BASE_URL}/auth` },
      ],
    });
    TestBed.inject(AuthSessionService).save(VALID_SESSION);
    httpTesting = TestBed.inject(HttpTestingController);
    consoleSpies = (['error', 'warn', 'log'] as const).map((method) =>
      vi.spyOn(console, method),
    );
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
    httpTesting.verify({ ignoreCancelled: true });
    document.querySelector('.cdk-overlay-container')?.replaceChildren();
    sessionStorage.clear();
  });

  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    await harness.fixture.whenStable();
  }

  async function open(): Promise<TestRequest> {
    await harness.navigateByUrl('/dashboard/edit');
    element = harness.routeNativeElement as HTMLElement;
    return httpTesting.expectOne({ method: 'GET', url: BUSINESS_URL });
  }

  async function respond(request: TestRequest, body: object, status = 200): Promise<void> {
    request.flush(body, { status, statusText: status < 400 ? 'OK' : 'Erro' });
    await settle();
  }

  async function openReady(): Promise<void> {
    await respond(await open(), FOUND_BODY);
  }

  function form(): HTMLFormElement | null {
    return element.querySelector('app-business-edit-form form');
  }

  function control(field: string): HTMLInputElement {
    return element.querySelector(`[formcontrolname="${field}"]`) as HTMLInputElement;
  }

  async function type(field: string, value: string): Promise<void> {
    control(field).value = value;
    control(field).dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    control(field).dispatchEvent(new Event('blur'));
    await harness.fixture.whenStable();
  }

  async function save(): Promise<void> {
    form()?.dispatchEvent(new Event('submit'));
    await harness.fixture.whenStable();
  }

  async function changeNameAndSave(): Promise<TestRequest> {
    await type('name', 'Pet Amigo');
    await save();
    return httpTesting.expectOne({ method: 'PUT', url: BUSINESS_URL });
  }

  function currentUrl(): string {
    return TestBed.inject(Router).url;
  }

  function overlayText(): string {
    return document.querySelector('.cdk-overlay-container')?.textContent ?? '';
  }

  describe('fluxo crítico (US1)', () => {
    it('should show the spinner while loading, without the form', async () => {
      const request = await open();
      const status = element.querySelector('[role="status"]');
      expect(status?.querySelector('mat-progress-spinner')).not.toBeNull();
      expect(status?.textContent).toContain('Carregando seus dados');
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Editar negócio');
      expect(form()).toBeNull();
      await respond(request, FOUND_BODY);
    });

    it('should prefill the form, save a single PUT and go to /dashboard with a notice', async () => {
      await openReady();
      expect(form()).not.toBeNull();
      expect(element.querySelector('h1')?.textContent?.trim()).toBe('Editar negócio');
      expect(control('name').value).toBe('pet_amigo');
      expect(control('email').value).toBe('');
      expect(control('telephone').value).toBe('(35) 99567-8901');

      const request = await changeNameAndSave();
      expect(request.request.headers.get('Authorization')).toBe(`Bearer ${TOKEN}`);
      expect(request.request.body).toEqual({
        name: 'Pet Amigo',
        descricao: 'pet do shop e cuidados para petizinhos',
        email: null,
        address: 'avenida das acacias - 310',
        telephone: '35995678901',
        detalhes: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
      });
      await respond(request, UPDATED_BODY);

      expect(currentUrl()).toBe('/dashboard');
      expect(overlayText()).toContain('Negócio atualizado com sucesso.');
    });

    it('should go to /dashboard through "Voltar" when nothing changed', async () => {
      await openReady();
      Array.from(element.querySelectorAll('button'))
        .find((button) => button.textContent?.includes('Voltar'))
        ?.click();
      await settle();
      expect(currentUrl()).toBe('/dashboard');
    });
  });

  describe('validação (US2)', () => {
    it('should send nothing while fields are invalid', async () => {
      await openReady();
      await type('name', '');
      await type('email', 'maria@');
      await type('telephone', '1199');
      await save();
      httpTesting.expectNone({ method: 'PUT', url: BUSINESS_URL });
      expect(element.querySelectorAll('mat-error').length).toBe(3);
    });
  });

  describe('acesso e carga (US4)', () => {
    it('should send a client without a business to /dashboard without the form', async () => {
      await respond(await open(), { ...FOUND_BODY, data: { client: { id: 7 }, business: null } });
      expect(currentUrl()).toBe('/dashboard');
      expect(overlayText()).not.toContain('Seu negócio não foi encontrado.');
    });

    it('should show the error and retry on "Tentar novamente"', async () => {
      await respond(await open(), { message: SERVICE_MESSAGE }, 500);
      const alert = element.querySelector('[role="alert"]');
      expect(alert?.textContent).toContain(LOAD_ERROR);
      expect(element.textContent).not.toContain(SERVICE_MESSAGE);
      expect(form()).toBeNull();

      alert?.querySelector('button')?.click();
      await harness.fixture.whenStable();
      expect(element.querySelector('[role="status"]')).not.toBeNull();
      expect(form()).toBeNull();
      await respond(httpTesting.expectOne(BUSINESS_URL), FOUND_BODY);
      expect(form()).not.toBeNull();
    });

    it('should send to /login and drop the session on 401', async () => {
      await respond(await open(), {}, 401);
      expect(currentUrl()).toBe('/login');
      expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
    });

    it('should send to /login and drop the session on 401 while saving', async () => {
      await openReady();
      await respond(await changeNameAndSave(), {}, 401);
      expect(currentUrl()).toBe('/login');
      expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
    });
  });

  describe('falha ao salvar (US5)', () => {
    it('should keep the changes, show the generic alert on 500 and allow a new PUT', async () => {
      await openReady();
      await respond(await changeNameAndSave(), { message: SERVICE_MESSAGE }, 500);

      expect(element.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
        'Não foi possível atualizar seu negócio agora. Tente novamente em instantes.',
      );
      expect(control('name').value).toBe('Pet Amigo');
      expect(element.textContent).not.toContain(SERVICE_MESSAGE);
      expect(currentUrl()).toBe('/dashboard/edit');

      await save();
      await respond(httpTesting.expectOne({ method: 'PUT', url: BUSINESS_URL }), UPDATED_BODY);
      expect(currentUrl()).toBe('/dashboard');
    });

    it('should not highlight fields on 400 with field errors', async () => {
      await openReady();
      const body = {
        message: SERVICE_MESSAGE,
        error: { errors: { descricao: ['Informe a descrição do negócio.'] } },
      };
      await respond(await changeNameAndSave(), body, 400);

      expect(element.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
        'Verifique os dados informados e tente novamente.',
      );
      expect(element.querySelectorAll('mat-error').length).toBe(0);
      expect(element.textContent).not.toContain('Informe a descrição do negócio.');
    });

    it('should warn and go to /dashboard on 404', async () => {
      await openReady();
      await respond(await changeNameAndSave(), { message: SERVICE_MESSAGE }, 404);
      expect(currentUrl()).toBe('/dashboard');
      expect(overlayText()).toContain('Seu negócio não foi encontrado.');
    });
  });
});
