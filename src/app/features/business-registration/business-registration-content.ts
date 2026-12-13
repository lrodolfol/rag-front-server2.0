/**
 * Textos pt-BR e timeout próprios do cadastro de negócio (contracts/business-registration-ui.md).
 * Os comuns ao cadastro e à edição ficam em `../business-form/business-form-content.ts`.
 */

import { BRAND_NAME } from '../../core/branding/brand';

export const BUSINESS_REGISTRATION_PAGE_TITLE = `Novo negócio — ${BRAND_NAME}`;

export const BUSINESS_REGISTRATION_TIMEOUT_MS = 30_000;

// Página
export const PAGE_HEADING = 'Novo negócio';
export const CHECKING_TEXT = 'Verificando seus dados';
export const CHECK_ERROR_TEXT =
  'Não foi possível carregar seus dados agora. Tente novamente em instantes.';
export const RETRY_LABEL = 'Tentar novamente';

// Envio
export const SUBMIT_LABEL = 'Cadastrar negócio';
export const SUBMITTING_LABEL = 'Cadastrando negócio';

// Diálogo de descarte
export const DISCARD_DIALOG_TITLE = 'Descartar os dados preenchidos?';

// Snackbars
export const REGISTER_SUCCESS_TEXT = 'Negócio cadastrado com sucesso.';
export const ALREADY_REGISTERED_TEXT = 'Você já possui um negócio cadastrado.';
export const SNACKBAR_CLOSE_LABEL = 'Fechar';

// Falhas de envio (data-model.md §5)
export const GENERIC_FAILURE_TEXT =
  'Não foi possível cadastrar seu negócio agora. Tente novamente em instantes.';
export const INVALID_DATA_FAILURE_TEXT = 'Verifique os dados informados e tente novamente.';
