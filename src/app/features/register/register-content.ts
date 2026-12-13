import { BRAND_NAME } from '../../core/branding/brand';
import { NavigationItem } from '../../core/layout/navigation-item';
import { AppPaths } from '../../core/routing/app-paths';

export const REGISTER_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { label: 'início', icon: 'home', path: AppPaths.home },
];

export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;

export const REGISTRATION_TIMEOUT_IN_MILLISECONDS = 30_000;

export const REGISTER_TITLE_TEXT = 'Crie sua conta';
export const REGISTER_SUBTITLE_TEXT = `Cadastre e gerencie seus negócios no ${BRAND_NAME}`;

export const NAME_LABEL = 'Seu nome';
export const EMAIL_LABEL = 'E-mail';
export const PASSWORD_LABEL = 'Senha';

export const SUBMIT_BUTTON_LABEL = 'criar minha conta';
export const SHOW_PASSWORD_LABEL = 'Mostrar senha';
export const HIDE_PASSWORD_LABEL = 'Ocultar senha';
export const SUBMITTING_LABEL = 'Enviando cadastro';

export const REQUIRED_FIELD_TEXT = 'Campo obrigatório';
export const INVALID_EMAIL_TEXT = 'Informe um e-mail válido';

export const EMAIL_TAKEN_FALLBACK_TEXT = 'Este e-mail já está cadastrado';
export const SUCCESS_FALLBACK_TEXT = 'Cadastro realizado!';
export const GENERIC_ERROR_TEXT =
  'Não foi possível concluir o cadastro agora. Tente novamente em instantes.';
