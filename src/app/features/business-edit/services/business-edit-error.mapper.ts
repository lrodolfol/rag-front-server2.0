import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import {
  GENERIC_FAILURE_TEXT,
  INVALID_DATA_FAILURE_TEXT,
  NOT_FOUND_TEXT,
} from '../business-edit-content';
import { BusinessEditFailure } from '../models/business-edit-failure';

const GENERIC: BusinessEditFailure = { kind: 'generic' };
const INVALID_DATA: BusinessEditFailure = { kind: 'invalid-data' };
const NOT_FOUND: BusinessEditFailure = { kind: 'not-found' };

const FAILURE_TEXT: Readonly<Record<BusinessEditFailure['kind'], string>> = {
  generic: GENERIC_FAILURE_TEXT,
  'invalid-data': INVALID_DATA_FAILURE_TEXT,
  'not-found': NOT_FOUND_TEXT,
};

/**
 * Erro do `PUT` (HTTP, timeout ou outro) → falha (contracts/business-update-api.md §2). O corpo da
 * resposta nunca é lido: nenhuma mensagem do serviço chega à tela.
 */
export function mapBusinessEditError(error: unknown): BusinessEditFailure {
  if (!(error instanceof HttpErrorResponse)) {
    return GENERIC;
  }
  switch (error.status) {
    case HttpStatusCode.BadRequest:
    case HttpStatusCode.UnprocessableEntity:
      return INVALID_DATA;
    case HttpStatusCode.NotFound:
      return NOT_FOUND;
    default:
      return GENERIC;
  }
}

/** Texto pt-BR exibido para a falha. */
export function businessEditFailureMessage(failure: BusinessEditFailure): string {
  return FAILURE_TEXT[failure.kind];
}
