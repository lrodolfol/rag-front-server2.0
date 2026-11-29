import { HttpErrorResponse } from '@angular/common/http';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import {
  errorToPasswordRecoveryResult,
  toPasswordRecoveryResult,
} from './password-recovery-result.mapper';

const ACCEPTED = {
  statusCode: 202,
  success: true,
  message: 'Se o e-mail estiver cadastrado, enviaremos um link.',
  data: null,
  error: null,
};

const VALIDATION = {
  statusCode: 400,
  success: false,
  message: 'Um ou mais campos são inválidos.',
  data: null,
  error: {
    title: 'Um ou mais campos são inválidos.',
    status: 400,
    instance: '/api/v1/client/new-pass-recuvery-request',
    errors: { email: ['Informe o e-mail.'] },
    correlationId: '268fba5d-cf78-4d61-953f-edb055976182',
  },
};

function httpError(status: number, body: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: body });
}

function failure(message: string | null, emailError: string | null = null) {
  return { kind: 'failed', failure: { message, emailError } };
}

describe('toPasswordRecoveryResult', () => {
  it('should accept with the service message, ignoring the body statusCode', () => {
    expect(toPasswordRecoveryResult(ACCEPTED)).toEqual({ kind: 'sent', message: ACCEPTED.message });
  });

  for (const body of [null, {}, { success: true, message: '   ' }]) {
    it(`should use the default text for ${JSON.stringify(body)}`, () => {
      expect(toPasswordRecoveryResult(body)).toEqual({
        kind: 'sent',
        message: PASSWORD_RECOVERY_CONTENT.requestAccepted,
      });
    });
  }

  it('should treat a 2xx with success false as a refusal', () => {
    expect(toPasswordRecoveryResult({ success: false, message: 'Recusado.' })).toEqual(
      failure('Recusado.'),
    );
  });
});

describe('errorToPasswordRecoveryResult', () => {
  it('should put the first e-mail error on the field', () => {
    expect(errorToPasswordRecoveryResult(httpError(400, VALIDATION))).toEqual(
      failure(null, 'Informe o e-mail.'),
    );
  });

  it('should accept a string JSON body and a differently cased key', () => {
    const body = JSON.stringify({ success: false, error: { errors: { Email: ['Inválido.'] } } });

    expect(errorToPasswordRecoveryResult(httpError(400, body))).toEqual(failure(null, 'Inválido.'));
  });

  it('should show the fixed text on 429', () => {
    expect(errorToPasswordRecoveryResult(httpError(429, { message: 'x' }))).toEqual(
      failure(PASSWORD_RECOVERY_CONTENT.rateLimited),
    );
  });

  it('should use message, then detail, for other 4xx', () => {
    expect(errorToPasswordRecoveryResult(httpError(403, { message: 'Bloqueado.' }))).toEqual(
      failure('Bloqueado.'),
    );
    expect(
      errorToPasswordRecoveryResult(httpError(400, { error: { detail: 'Detalhe.' } })),
    ).toEqual(failure('Detalhe.'));
  });

  const unavailable: readonly [string, unknown][] = [
    ['4xx without a readable body', httpError(404, '<html>')],
    ['408', httpError(408, { message: 'x' })],
    ['500', httpError(500, { message: 'x' })],
    ['status 0', httpError(0)],
    ['a timeout', new Error('Timeout')],
  ];
  for (const [label, error] of unavailable) {
    it(`should report unavailability for ${label}`, () => {
      expect(errorToPasswordRecoveryResult(error)).toEqual(
        failure(PASSWORD_RECOVERY_CONTENT.requestUnavailable),
      );
    });
  }

  it('should never expose technical fields', () => {
    const result = JSON.stringify(errorToPasswordRecoveryResult(httpError(400, VALIDATION)));

    expect(result).not.toContain(VALIDATION.error.instance);
    expect(result).not.toContain(VALIDATION.error.correlationId);
  });
});
