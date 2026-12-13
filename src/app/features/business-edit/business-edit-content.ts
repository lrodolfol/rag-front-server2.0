/**
 * Textos pt-BR e timeout próprios da edição de negócio (contracts/business-edit-ui.md §1).
 * Os comuns ao cadastro e à edição ficam em `../business-form/business-form-content.ts`.
 */

import { BRAND_NAME } from '../../core/branding/brand';

export const BUSINESS_EDIT_PAGE_TITLE = `Editar negócio — ${BRAND_NAME}`;

export const BUSINESS_EDIT_TIMEOUT_MS = 30_000;

// Página
export const PAGE_HEADING = 'Editar negócio';
export const LOADING_TEXT = 'Carregando seus dados';
export const LOAD_ERROR_TEXT =
  'Não foi possível carregar seus dados agora. Tente novamente em instantes.';
export const RETRY_LABEL = 'Tentar novamente';

// Envio
export const SUBMIT_LABEL = 'Salvar alterações';
export const SUBMITTING_LABEL = 'Salvando alterações';

// Diálogo de descarte
export const DISCARD_DIALOG_TITLE = 'Descartar as alterações?';

// Snackbars
export const UPDATE_SUCCESS_TEXT = 'Negócio atualizado com sucesso.';
export const NOT_FOUND_TEXT = 'Seu negócio não foi encontrado.';
export const SNACKBAR_CLOSE_LABEL = 'Fechar';

// Falhas de envio (data-model.md §8)
export const GENERIC_FAILURE_TEXT =
  'Não foi possível atualizar seu negócio agora. Tente novamente em instantes.';
export const INVALID_DATA_FAILURE_TEXT = 'Verifique os dados informados e tente novamente.';
