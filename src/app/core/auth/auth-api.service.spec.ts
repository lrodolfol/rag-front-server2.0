import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EmailConfirmationResponseDataDto } from '../../features/email-confirmation/models/email-confirmation-response-data.dto';
import { LoginResponseDataDto } from '../../features/login/models/login-response-data.dto';
import { RegisterResponseDataDto } from '../../features/register/models/register-response-data.dto';
import { ApiResponseDto } from '../api/api-response.dto';
import { API_BASE_URL } from '../config/api-base-url.token';
import { AUTH_API_URL } from '../config/auth-api-url.token';
import { AuthApiService } from './auth-api.service';
import { PUBLIC_REQUEST } from './public-request.context';

const BASE_URL = 'http://api.test/api/v1/auth';
const API_URL = 'http://api.test/api/v1';
const CLIENT_HASH = 'Uk3zq5g0UsLHl7rhilhDbw';
const KEY_HASH = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';
const CONFIRMATION_URL = `${API_URL}/client/${CLIENT_HASH}/confirmation-register/${KEY_HASH}`;
const CONFIRMATION_RESPONSE: ApiResponseDto<EmailConfirmationResponseDataDto> = {
  statusCode: 200,
  success: true,
  message: 'E-mail confirmado com sucesso.',
  data: { status: 'confirmed' },
  error: null,
};
const REGISTER_URL = `${BASE_URL}/register`;
const LOGIN_URL = `${BASE_URL}/login`;
const REQUEST = { Name: 'Maria', Email: 'maria@example.com', Password: 'senha123' };
const RESPONSE: ApiResponseDto<RegisterResponseDataDto> = {
  statusCode: 201,
  success: true,
  message: 'Cadastro realizado com sucesso. Confirme o cadastro com seu e-mail',
  data: {
    clientId: 2,
    accessCode: 'sE1CMP8iqfYV',
    name: 'Maria',
    email: 'maria@example.com',
    createdAt: '2026-11-22T19:27:48.2031803+00:00',
  },
  error: null,
};
const LOGIN_REQUEST = { Email: 'maria@example.com', Password: 'NovaSenha123' };
const LOGIN_RESPONSE: ApiResponseDto<LoginResponseDataDto> = {
  statusCode: 200,
  success: true,
  message: 'Login realizado com sucesso.',
  data: {
    accessToken: 'eyJhbGciOi.token.assinatura',
    tokenType: 'Bearer',
    expiresAt: '2026-11-22T21:27:48+00:00',
    clientId: 2,
    accessCode: 'sE1CMP8iqfYV',
    business: null,
  },
  error: null,
};

describe('AuthApiService', () => {
  let service: AuthApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AUTH_API_URL, useValue: BASE_URL },
        { provide: API_BASE_URL, useValue: API_URL },
      ],
    });
    service = TestBed.inject(AuthApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should POST the DTO in the body to {base}/register without query string', () => {
    let received: unknown;
    service.register(REQUEST).subscribe((response) => (received = response));

    const request = httpTesting.expectOne(REGISTER_URL);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(REQUEST);
    expect(request.request.urlWithParams).toBe(REGISTER_URL);
    request.flush(RESPONSE, { status: 201, statusText: 'Created' });

    expect(received).toEqual(RESPONSE);
  });

  it('should propagate HTTP errors untouched', () => {
    let error: unknown;
    service.register(REQUEST).subscribe({ error: (caught: unknown) => (error = caught) });

    httpTesting.expectOne(REGISTER_URL).flush(null, { status: 409, statusText: 'Conflict' });

    expect(error).toBeInstanceOf(HttpErrorResponse);
    expect((error as HttpErrorResponse).status).toBe(409);
  });

  describe('confirmEmail', () => {
    const link = { clientIdentificationHash: CLIENT_HASH, keyHash: KEY_HASH };

    it('should GET the public confirmation URL without body and pass the response on', () => {
      let received: unknown;
      service.confirmEmail(link).subscribe((response) => (received = response));

      const request = httpTesting.expectOne(CONFIRMATION_URL);
      expect(request.request.method).toBe('GET');
      expect(request.request.body).toBeNull();
      expect(request.request.context.get(PUBLIC_REQUEST)).toBe(true);
      request.flush(CONFIRMATION_RESPONSE);

      expect(received).toEqual(CONFIRMATION_RESPONSE);
    });

    it('should encode both link segments', () => {
      service.confirmEmail({ clientIdentificationHash: 'a/b', keyHash: 'c?d' }).subscribe();

      httpTesting
        .expectOne(`${API_URL}/client/a%2Fb/confirmation-register/c%3Fd`)
        .flush(CONFIRMATION_RESPONSE);
    });

    it('should propagate a 400 untouched', () => {
      let error: unknown;
      service.confirmEmail(link).subscribe({ error: (caught: unknown) => (error = caught) });

      httpTesting
        .expectOne(CONFIRMATION_URL)
        .flush(null, { status: 400, statusText: 'Bad Request' });

      expect((error as HttpErrorResponse).status).toBe(400);
    });
  });

  describe('requestPasswordRecovery', () => {
    const url = `${API_URL}/client/new-pass-recuvery-request`;
    const body = { email: 'maria@example.com' };

    it('should POST the e-mail once as a public request', () => {
      service.requestPasswordRecovery(body).subscribe();

      const request = httpTesting.expectOne(url);
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual(body);
      expect(request.request.context.get(PUBLIC_REQUEST)).toBe(true);
      request.flush({ statusCode: 202, success: true, message: 'Ok.', data: null, error: null });
    });

    it('should propagate an error untouched', () => {
      let error: unknown;
      service
        .requestPasswordRecovery(body)
        .subscribe({ error: (caught: unknown) => (error = caught) });

      httpTesting.expectOne(url).flush(null, { status: 429, statusText: 'Too Many Requests' });

      expect((error as HttpErrorResponse).status).toBe(429);
    });
  });

  describe('resetPassword', () => {
    const link = { clientIdentificationHash: CLIENT_HASH, keyHash: KEY_HASH };
    const url = `${API_URL}/client/${CLIENT_HASH}/pass-recuvery/${KEY_HASH}`;
    const body = { newPassword: 'NovaSenha123', newPasswordConfirmation: 'NovaSenha123' };
    const response = { statusCode: 200, success: true, message: 'Ok.', data: null, error: null };

    it('should PUT the new password once as a public request', () => {
      service.resetPassword(link, body).subscribe();

      const request = httpTesting.expectOne(url);
      expect(request.request.method).toBe('PUT');
      expect(request.request.body).toEqual(body);
      expect(request.request.context.get(PUBLIC_REQUEST)).toBe(true);
      request.flush(response);
    });

    it('should encode both link segments', () => {
      service.resetPassword({ clientIdentificationHash: 'a/b', keyHash: 'c?d' }, body).subscribe();

      httpTesting.expectOne(`${API_URL}/client/a%2Fb/pass-recuvery/c%3Fd`).flush(response);
    });

    it('should propagate an error untouched', () => {
      let error: unknown;
      service.resetPassword(link, body).subscribe({ error: (caught: unknown) => (error = caught) });

      httpTesting.expectOne(url).flush(null, { status: 410, statusText: 'Gone' });

      expect((error as HttpErrorResponse).status).toBe(410);
    });
  });

  describe('login', () => {
    it('should POST the credentials once to {base}/login without Authorization', () => {
      let received: unknown;
      service.login(LOGIN_REQUEST).subscribe((response) => (received = response));

      const request = httpTesting.expectOne(LOGIN_URL);
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual(LOGIN_REQUEST);
      expect(request.request.urlWithParams).toBe(LOGIN_URL);
      expect(request.request.headers.has('Authorization')).toBe(false);
      request.flush(LOGIN_RESPONSE);

      expect(received).toEqual(LOGIN_RESPONSE);
    });

    it('should propagate a 401 untouched', () => {
      let error: unknown;
      service.login(LOGIN_REQUEST).subscribe({ error: (caught: unknown) => (error = caught) });

      httpTesting
        .expectOne(LOGIN_URL)
        .flush(
          { message: 'E-mail ou senha inválidos.' },
          { status: 401, statusText: 'Unauthorized' },
        );

      expect(error).toBeInstanceOf(HttpErrorResponse);
      expect((error as HttpErrorResponse).status).toBe(401);
    });
  });
});
