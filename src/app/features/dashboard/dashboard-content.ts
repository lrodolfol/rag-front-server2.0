import { BRAND_NAME } from '../../core/branding/brand';
import { HeaderAction } from '../../core/layout/header-action';
import { NavigationItem } from '../../core/layout/navigation-item';
import { AppPaths } from '../../core/routing/app-paths';

export const DASHBOARD_PAGE_TITLE = `Meus negócios — ${BRAND_NAME}`;

export const DASHBOARD_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { label: 'Testar Chatbot', icon: 'chat', path: AppPaths.chatbot },
  { label: 'Meus negócios', icon: 'grid_view', path: AppPaths.dashboard },
];

export const SIGN_OUT_LABEL = 'Sair';

export const SIGN_OUT_HEADER_ACTION: HeaderAction = {
  id: 'sign-out',
  label: SIGN_OUT_LABEL,
  icon: 'logout',
};

export const DASHBOARD_TIMEOUT_MS = 30_000;

export const DASHBOARD_HEADING = 'Meus negócios';
export const DASHBOARD_SUBHEADING = 'Gerencie os negócios que você cadastrou no diretório.';

/** Saudação sem nome disponível (FR-005). */
export const GREETING_FALLBACK = 'Olá!';

/** Saudação com o primeiro nome do cliente: "Olá, {primeiro nome}!" (FR-001). */
export function greetingWithName(firstName: string): string {
  return `Olá, ${firstName}!`;
}
export const NEW_BUSINESS_LABEL = 'Novo negócio';

export const LOADING_TEXT = 'Carregando seus dados';

export const LOAD_ERROR_TEXT =
  'Não foi possível carregar seus dados agora. Tente novamente em instantes.';
export const RETRY_LABEL = 'Tentar novamente';

export const EMPTY_HEADING = 'Nenhum negócio ainda';
export const EMPTY_TEXT = 'Cadastre seu primeiro negócio para aparecer no chatbot.';
export const REGISTER_NOW_LABEL = 'Cadastrar agora';

export const EDIT_LABEL = 'Editar';
export const DELETE_ARIA_LABEL = 'Excluir negócio';

export const CHATBOT_PREVIEW_HEADING = 'Veja como aparece no chatbot';
export const CHATBOT_PREVIEW_TEXT = 'Teste perguntas como "estou com fome" no simulador.';
export const OPEN_CHAT_LABEL = 'Abrir o chat';

export const DELETE_DIALOG_TITLE = (name: string): string => `Remover o negócio "${name}"?`;
export const DELETE_DIALOG_WARNING = 'Esta ação não pode ser desfeita.';
export const DELETE_DIALOG_CANCEL_LABEL = 'Cancelar';
export const DELETE_DIALOG_CONFIRM_LABEL = 'Remover';
export const DELETE_IN_PROGRESS_TEXT = 'Removendo negócio';
export const DELETE_SUCCESS_MESSAGE = 'Negócio removido com sucesso.';
export const DELETE_FAILURE_MESSAGE =
  'Não foi possível remover o negócio agora. Tente novamente em instantes.';
export const SNACKBAR_CLOSE_LABEL = 'Fechar';
