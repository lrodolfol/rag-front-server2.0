import { HttpErrorResponse } from '@angular/common/http';
import {
  isRecord,
  parseApiResponseBody,
  readableMessage,
  UnknownRecord,
} from '../../../../core/api/api-response-body';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordRecoveryResult } from '../models/password-recovery-result';

/** Resposta 2xx → resultado. O `statusCode` do corpo é ignorado (research R-05). */
export function toPasswordRecoveryResult(response: unknown): PasswordRecoveryResult {
  const body = parseApiResponseBody(response);
  if (body?.['success'] === false) {
    return toRefusal(body);
  }
  return {
    kind: 'sent',
    message: readableMessage(body?.['message']) ?? PASSWORD_RECOVERY_CONTENT.requestAccepted,
  };
}

/** 400 no campo, 429, outro 4xx; o resto (408, 5xx, rede, timeout) é indisponibilidade. */
export function errorToPasswordRecoveryResult(error: unknown): PasswordRecoveryResult {
  if (!(error instanceof HttpErrorResponse) || !isRefusalStatus(error.status)) {
    return failed(PASSWORD_RECOVERY_CONTENT.requestUnavailable);
  }
  if (error.status === 429) {
    return failed(PASSWORD_RECOVERY_CONTENT.rateLimited);
  }
  const body = parseApiResponseBody(error.error);
  const emailError = error.status === 400 ? readEmailError(body) : null;
  if (emailError !== null) {
    return { kind: 'failed', failure: { message: null, emailError } };
  }
  return toRefusal(body);
}

function isRefusalStatus(status: number): boolean {
  return status >= 400 && status < 500 && status !== 408;
}

function failed(message: string): PasswordRecoveryResult {
  return { kind: 'failed', failure: { message, emailError: null } };
}

/** Só `message` e `error.detail` são exibíveis; os demais campos são técnicos. */
function toRefusal(body: UnknownRecord | null): PasswordRecoveryResult {
  const error = body?.['error'];
  const detail = isRecord(error) ? error['detail'] : null;
  return failed(
    readableMessage(body?.['message']) ??
      readableMessage(detail) ??
      PASSWORD_RECOVERY_CONTENT.requestUnavailable,
  );
}

function readEmailError(body: UnknownRecord | null): string | null {
  const error = body?.['error'];
  const errors = isRecord(error) ? error['errors'] : null;
  if (!isRecord(errors)) {
    return null;
  }
  const entry = Object.entries(errors).find(([key]) => key.toLowerCase() === 'email');
  const messages = entry?.[1];
  return Array.isArray(messages) ? readableMessage(messages[0]) : null;
}
