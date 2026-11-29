import { HttpErrorResponse } from '@angular/common/http';
import {
  isRecord,
  parseApiResponseBody,
  readableMessage,
  UnknownRecord,
} from '../../../core/api/api-response-body';
import { EMAIL_CONFIRMATION_CONTENT } from '../email-confirmation-content';
import { EmailConfirmationResult } from '../models/email-confirmation-result';
import { EmailConfirmationStatusDto } from '../models/email-confirmation-response-data.dto';

const ALREADY_CONFIRMED: EmailConfirmationStatusDto = 'alreadyConfirmed';

/** Resposta 2xx → resultado. Status desconhecido com sucesso conta como confirmado (R-04). */
export function toEmailConfirmationResult(response: unknown): EmailConfirmationResult {
  const body = parseApiResponseBody(response);
  if (body?.['success'] === false) {
    return toInvalidLink(body);
  }
  const data = body?.['data'];
  const message = readServiceMessage(body);
  if (isRecord(data) && data['status'] === ALREADY_CONFIRMED) {
    return {
      kind: 'already-confirmed',
      message: message ?? EMAIL_CONFIRMATION_CONTENT.alreadyConfirmed,
    };
  }
  return { kind: 'confirmed', message: message ?? EMAIL_CONFIRMATION_CONTENT.confirmed };
}

/** Recusa 4xx → link inválido; rede, 5xx, timeout ou erro inesperado → indisponível. */
export function errorToEmailConfirmationResult(error: unknown): EmailConfirmationResult {
  if (isRefusal(error)) {
    return toInvalidLink(parseApiResponseBody(error.error));
  }
  return { kind: 'unavailable', message: EMAIL_CONFIRMATION_CONTENT.unavailable };
}

function isRefusal(error: unknown): error is HttpErrorResponse {
  return error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500;
}

function toInvalidLink(body: UnknownRecord | null): EmailConfirmationResult {
  const message = readServiceMessage(body) ?? EMAIL_CONFIRMATION_CONTENT.invalidLink;
  return { kind: 'invalid-link', message };
}

/** Só `message` e `error.detail` são exibíveis; os demais campos são técnicos. */
function readServiceMessage(body: UnknownRecord | null): string | null {
  const error = body?.['error'];
  const detail = isRecord(error) ? error['detail'] : null;
  return readableMessage(body?.['message']) ?? readableMessage(detail);
}
