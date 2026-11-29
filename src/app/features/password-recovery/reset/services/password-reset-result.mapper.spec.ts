import { HttpErrorResponse } from '@angular/common/http';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { errorToPasswordResetResult, toPasswordResetResult } from './password-reset-result.mapper';

const INSTANCE = '/api/v1/client/{selector}/pass-recuvery/{validator}';
const INVALID_LINK_MESSAGE =
  'Link de redefinição de senha inválido. Use o link do e-mail de recuperação mais recente.';
const EXPIRED_MESSAGE =
  'O link de redefinição de senha expirou. Solicite uma nova recuperação de senha.';
const PASSWORD_MESSAGE =
  'A senha deve ter no mínimo 8 caracteres, com ao menos uma letra e um número.';
const CONFIRMATION_MESSAGE = 'A confirmação da senha deve ser igual à nova senha.';

const REFUSED_PASSWORD = {
  statusCode: 400,
  success: false,
  message: 'Um ou mais campos são inválidos.',
  data: null,
  error: {
    title: 'Um ou mais campos são inválidos.',
    status: 400,
    instance: INSTANCE,
    errors: {
      newPassword: [PASSWORD_MESSAGE],
      newPasswordConfirmation: [CONFIRMATION_MESSAGE],
    },
    correlationId: 'correlation-id',
  },
};

function refusal(status: number, title: string, message: string) {
  return {
    statusCode: status,
    success: false,
    message,
    data: null,
    error: { title, status, detail: message, instance: INSTANCE, correlationId: 'correlation-id' },
  };
}

function httpError(status: number, body: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error: body });
}

describe('toPasswordResetResult', () => {
  it('should succeed with the service message, ignoring the body statusCode', () => {
    const body = { statusCode: 202, success: true, message: 'Senha alterada.' };

    expect(toPasswordResetResult(body)).toEqual({ kind: 'succeeded', message: 'Senha alterada.' });
  });

  it('should use the default text without a message', () => {
    expect(toPasswordResetResult(null)).toEqual({
      kind: 'succeeded',
      message: PASSWORD_RECOVERY_CONTENT.succeeded,
    });
  });

  it('should reject the link on a 2xx with success false', () => {
    expect(toPasswordResetResult({ success: false })).toEqual({
      kind: 'link-rejected',
      message: PASSWORD_RECOVERY_CONTENT.rejectedLink,
    });
  });
});

describe('errorToPasswordResetResult', () => {
  it('should report refused fields on 400 with errors', () => {
    expect(errorToPasswordResetResult(httpError(400, REFUSED_PASSWORD))).toEqual({
      kind: 'invalid-fields',
      message: REFUSED_PASSWORD.message,
      fieldErrors: {
        newPassword: PASSWORD_MESSAGE,
        newPasswordConfirmation: CONFIRMATION_MESSAGE,
      },
    });
  });

  it('should accept a string JSON body and differently cased keys', () => {
    const body = JSON.stringify({ success: false, error: { errors: { NewPassword: ['Fraca.'] } } });

    expect(errorToPasswordResetResult(httpError(400, body))).toEqual({
      kind: 'invalid-fields',
      message: 'Fraca.',
      fieldErrors: { newPassword: 'Fraca.' },
    });
  });

  for (const [status, title, message] of [
    [400, 'Requisição inválida', INVALID_LINK_MESSAGE],
    [410, 'Link expirado', EXPIRED_MESSAGE],
  ] as const) {
    it(`should reject the link on ${status} without errors`, () => {
      expect(
        errorToPasswordResetResult(httpError(status, refusal(status, title, message))),
      ).toEqual({ kind: 'link-rejected', message });
    });
  }

  it('should use detail, then the default text, for other 4xx', () => {
    expect(errorToPasswordResetResult(httpError(404, { error: { detail: 'Sumiu.' } }))).toEqual({
      kind: 'link-rejected',
      message: 'Sumiu.',
    });
    expect(errorToPasswordResetResult(httpError(403, '<html>'))).toEqual({
      kind: 'link-rejected',
      message: PASSWORD_RECOVERY_CONTENT.rejectedLink,
    });
  });

  it('should show the fixed text on 429', () => {
    expect(errorToPasswordResetResult(httpError(429, { message: 'x' }))).toEqual({
      kind: 'rate-limited',
      message: PASSWORD_RECOVERY_CONTENT.rateLimited,
    });
  });

  const unavailable: readonly [string, unknown][] = [
    ['408', httpError(408, { message: 'x' })],
    ['503', httpError(503, { message: 'x' })],
    ['status 0', httpError(0)],
    ['a timeout', new Error('Timeout')],
  ];
  for (const [label, error] of unavailable) {
    it(`should report unavailability for ${label}`, () => {
      expect(errorToPasswordResetResult(error)).toEqual({
        kind: 'unavailable',
        message: PASSWORD_RECOVERY_CONTENT.resetUnavailable,
      });
    });
  }

  it('should never expose technical fields', () => {
    const result = JSON.stringify(errorToPasswordResetResult(httpError(400, REFUSED_PASSWORD)));

    expect(result).not.toContain(INSTANCE);
    expect(result).not.toContain('correlation-id');
  });
});
