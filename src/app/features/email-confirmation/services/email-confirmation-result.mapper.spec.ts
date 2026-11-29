import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { EMAIL_CONFIRMATION_CONTENT } from '../email-confirmation-content';
import {
  errorToEmailConfirmationResult,
  toEmailConfirmationResult,
} from './email-confirmation-result.mapper';

const CONFIRMED_MESSAGE =
  'E-mail confirmado com sucesso. Sua conta está ativa e você já pode fazer login.';
const ALREADY_MESSAGE = 'Este e-mail já foi confirmado. Você já pode fazer login.';
const INVALID_MESSAGE =
  'Link de confirmação inválido. Use o link do e-mail de confirmação mais recente.';
const INSTANCE = '/api/v1/client/abc/confirmation-register/def';
const CORRELATION_ID = '814d54ac-da2b-4af1-94fc-4cc02b6da59d';
const TECHNICAL_TITLE = 'Requisição inválida';
const INVALID_BODY = {
  statusCode: 400,
  success: false,
  message: INVALID_MESSAGE,
  data: null,
  error: {
    title: TECHNICAL_TITLE,
    status: 400,
    detail: INVALID_MESSAGE,
    instance: INSTANCE,
    correlationId: CORRELATION_ID,
  },
};

function success(data: unknown, message: unknown = CONFIRMED_MESSAGE): unknown {
  return { statusCode: 200, success: true, message, data, error: null };
}

function httpError(status: number, body: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: body });
}

describe('toEmailConfirmationResult', () => {
  it('should map "confirmed" with the service message', () => {
    expect(toEmailConfirmationResult(success({ status: 'confirmed' }))).toEqual({
      kind: 'confirmed',
      message: CONFIRMED_MESSAGE,
    });
  });

  it('should map "alreadyConfirmed" with the service message', () => {
    const response = success({ status: 'alreadyConfirmed' }, ALREADY_MESSAGE);

    expect(toEmailConfirmationResult(response)).toEqual({
      kind: 'already-confirmed',
      message: ALREADY_MESSAGE,
    });
  });

  it('should treat an unknown status or missing data as confirmed', () => {
    expect(toEmailConfirmationResult(success({ status: 'other' })).kind).toBe('confirmed');
    expect(toEmailConfirmationResult(success(null)).kind).toBe('confirmed');
  });

  it('should map success: false to an invalid link', () => {
    expect(toEmailConfirmationResult(INVALID_BODY)).toEqual({
      kind: 'invalid-link',
      message: INVALID_MESSAGE,
    });
  });

  for (const message of [undefined, '', '   ']) {
    it(`should use the default text when the message is ${JSON.stringify(message)}`, () => {
      const confirmed = { success: true, message, data: { status: 'confirmed' } };
      const already = { success: true, message, data: { status: 'alreadyConfirmed' } };
      const refused = { success: false, message, data: null };

      expect(toEmailConfirmationResult(confirmed).message).toBe(
        EMAIL_CONFIRMATION_CONTENT.confirmed,
      );
      expect(toEmailConfirmationResult(already).message).toBe(
        EMAIL_CONFIRMATION_CONTENT.alreadyConfirmed,
      );
      expect(toEmailConfirmationResult(refused).message).toBe(
        EMAIL_CONFIRMATION_CONTENT.invalidLink,
      );
    });
  }

  it('should trim the service message', () => {
    const response = success({ status: 'confirmed' }, '  Tudo certo.  ');

    expect(toEmailConfirmationResult(response).message).toBe('Tudo certo.');
  });
});

describe('errorToEmailConfirmationResult', () => {
  const invalid = { kind: 'invalid-link', message: INVALID_MESSAGE };

  it('should map a 400 to an invalid link with the service message', () => {
    expect(errorToEmailConfirmationResult(httpError(400, INVALID_BODY))).toEqual(invalid);
  });

  it('should fall back to error.detail', () => {
    const body = { ...INVALID_BODY, message: undefined };

    expect(errorToEmailConfirmationResult(httpError(400, body))).toEqual(invalid);
  });

  it('should read a body sent as a JSON string', () => {
    const error = httpError(400, JSON.stringify(INVALID_BODY));

    expect(errorToEmailConfirmationResult(error)).toEqual(invalid);
  });

  for (const status of [404, 410, 422, 401]) {
    it(`should map ${status} without body to the default invalid link text`, () => {
      expect(errorToEmailConfirmationResult(httpError(status))).toEqual({
        kind: 'invalid-link',
        message: 'Este link de confirmação é inválido ou expirou.',
      });
    });
  }

  const unavailable: readonly [string, unknown][] = [
    ['a network failure', httpError(0)],
    ['a 500', httpError(500, INVALID_BODY)],
    ['a 503', httpError(503)],
    ['a timeout', new TimeoutError()],
    ['a non-JSON 200', httpError(200, '<html></html>')],
    ['an Error', new Error('x')],
    ['a thrown string', 'x'],
  ];
  for (const [label, error] of unavailable) {
    it(`should map ${label} to unavailable with the fixed text`, () => {
      expect(errorToEmailConfirmationResult(error)).toEqual({
        kind: 'unavailable',
        message: EMAIL_CONFIRMATION_CONTENT.unavailable,
      });
    });
  }

  it('should never expose technical fields in the message', () => {
    const body = { ...INVALID_BODY, message: undefined };
    const messages = [400, 500].map(
      (status) => errorToEmailConfirmationResult(httpError(status, body)).message,
    );

    for (const message of messages) {
      for (const technical of [CORRELATION_ID, INSTANCE, TECHNICAL_TITLE, '400', '500']) {
        expect(message).not.toContain(technical);
      }
    }
  });
});
