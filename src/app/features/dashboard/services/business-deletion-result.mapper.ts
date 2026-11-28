import { HttpErrorResponse } from '@angular/common/http';
import { isRecord } from '../../../core/api/api-response-body';
import { BusinessDeletionResult } from '../models/business-deletion-result';

/**
 * Converte a resposta 2xx do `DELETE` em `BusinessDeletionResult`
 * (contracts/business-deletion-api.md, "Mapeamento"). Nenhum texto do servidor é lido.
 */
export function toBusinessDeletionResult(response: unknown): BusinessDeletionResult {
  return isRecord(response) && response['success'] !== false ? 'deleted' : 'failed';
}

/** 404 ("não há negócio") conta como excluído (FR-009); qualquer outro erro é falha (FR-010). */
export function errorToBusinessDeletionResult(error: unknown): BusinessDeletionResult {
  return error instanceof HttpErrorResponse && error.status === 404 ? 'deleted' : 'failed';
}
