import { HttpErrorResponse } from '@angular/common/http';
import {
  isRecord,
  parseApiResponseBody,
  readableMessage,
  UnknownRecord,
} from '../../../../core/api/api-response-body';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordResetField } from '../models/password-reset-failure';
import { PasswordResetResult } from '../models/password-reset-result';

type FieldErrors = Partial<Record<PasswordResetField, string>>;

const FIELDS: readonly PasswordResetField[] = ['newPassword', 'newPasswordConfirmation'];

/** Resposta 2xx → resultado. O `statusCode` do corpo é ignorado (research R-05). */
export function toPasswordResetResult(response: unknown): PasswordResetResult {
  const body = parseApiResponseBody(response);
  if (body?.['success'] === false) {
    return toRejectedLink(body);
  }
  return {
    kind: 'succeeded',
    message: readableMessage(body?.['message']) ?? PASSWORD_RECOVERY_CONTENT.succeeded,
  };
}

/** 429, campos recusados ou link recusado (4xx); 408, 5xx, rede e timeout → indisponível. */
export function errorToPasswordResetResult(error: unknown): PasswordResetResult {
  if (!(error instanceof HttpErrorResponse) || !isRefusalStatus(error.status)) {
    return { kind: 'unavailable', message: PASSWORD_RECOVERY_CONTENT.resetUnavailable };
  }
  if (error.status === 429) {
    return { kind: 'rate-limited', message: PASSWORD_RECOVERY_CONTENT.rateLimited };
  }
  const body = parseApiResponseBody(error.error);
  const fieldErrors = error.status === 400 ? readFieldErrors(body) : {};
  const firstFieldMessage = Object.values(fieldErrors)[0];
  if (firstFieldMessage !== undefined) {
    const message = readableMessage(body?.['message']) ?? firstFieldMessage;
    return { kind: 'invalid-fields', message, fieldErrors };
  }
  return toRejectedLink(body);
}

function isRefusalStatus(status: number): boolean {
  return status >= 400 && status < 500 && status !== 408;
}

/** Só `message` e `error.detail` são exibíveis; os demais campos são técnicos. */
function toRejectedLink(body: UnknownRecord | null): PasswordResetResult {
  const error = body?.['error'];
  const detail = isRecord(error) ? error['detail'] : null;
  return {
    kind: 'link-rejected',
    message:
      readableMessage(body?.['message']) ??
      readableMessage(detail) ??
      PASSWORD_RECOVERY_CONTENT.rejectedLink,
  };
}

/** Primeira mensagem de cada campo conhecido; chaves sem diferenciar maiúsculas. */
function readFieldErrors(body: UnknownRecord | null): FieldErrors {
  const error = body?.['error'];
  const errors = isRecord(error) ? error['errors'] : null;
  const fieldErrors: FieldErrors = {};
  if (!isRecord(errors)) {
    return fieldErrors;
  }
  for (const [key, messages] of Object.entries(errors)) {
    const field = FIELDS.find((name) => name.toLowerCase() === key.toLowerCase());
    const message = Array.isArray(messages) ? readableMessage(messages[0]) : null;
    if (field !== undefined && message !== null) {
      fieldErrors[field] = message;
    }
  }
  return fieldErrors;
}
