import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { isRecord, readableMessage, UnknownRecord } from '../../../core/api/api-response-body';
import { extractDigits, formatPhone } from '../../../core/forms/phone-mask';
import { BusinessFormValue } from '../../business-form/models/business-form-value';
import { BusinessEditLoadResult } from '../models/business-edit-load-result';

const NOT_FOUND: BusinessEditLoadResult = { kind: 'not-found' };
const INVALID: BusinessEditLoadResult = { kind: 'invalid' };

/**
 * Resposta do `GET {API_BASE_URL}/{clientId}/business` → valores do formulário (data-model.md §5).
 * Mesmas regras de forma de `toBusinessLoadResult`; textos mantidos como recebidos (sem `trim`).
 */
export function toBusinessEditLoadResult(response: unknown): BusinessEditLoadResult {
  if (!isRecord(response) || response['success'] === false) {
    return INVALID;
  }
  const data = response['data'];
  if (!isRecord(data)) {
    return INVALID;
  }
  const business = data['business'];
  if (business === null) {
    return NOT_FOUND;
  }
  if (!isRecord(business) || readableMessage(business['name']) === null) {
    return INVALID;
  }
  return { kind: 'found', value: toFormValue(business) };
}

/** Erro da carga (HTTP, timeout ou outro): 404 → sem negócio; o resto → falha de carga. */
export function errorToBusinessEditLoadResult(error: unknown): BusinessEditLoadResult {
  return error instanceof HttpErrorResponse && error.status === HttpStatusCode.NotFound
    ? NOT_FOUND
    : INVALID;
}

function toFormValue(business: UnknownRecord): BusinessFormValue {
  const telephone = text(business['telephone']);
  return {
    name: text(business['name']),
    description: text(business['description']),
    details: text(business['details']),
    address: text(business['address']),
    email: text(business['email']),
    telephone: formatPhone(extractDigits(telephone)),
  };
}

/** Ausente, `null` ou não string → `''` (nunca "null"/"undefined" no campo). */
function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}
