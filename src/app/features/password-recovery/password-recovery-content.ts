/** Textos pt-BR, tempos e limites da recuperação de senha (contracts/password-recovery-ui.md). */
import { BRAND_NAME } from '../../core/branding/brand';
import { NavigationItem } from '../../core/layout/navigation-item';
import { AppPaths } from '../../core/routing/app-paths';

export const PASSWORD_RECOVERY_PAGE_TITLE = `Recuperar senha — ${BRAND_NAME}`;
export const PASSWORD_RESET_PAGE_TITLE = `Redefinir senha — ${BRAND_NAME}`;

/** Vale para as duas telas. */
export const PASSWORD_REQUEST_TIMEOUT_MS = 15_000;
export const PASSWORD_RESET_REDIRECT_DELAY_MS = 3_000;
export const EMAIL_MAX_LENGTH = 254;

export const PASSWORD_RECOVERY_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { label: 'início', icon: 'home', path: AppPaths.home },
];

export const PASSWORD_RECOVERY_CONTENT = {
  // Comuns
  requiredField: 'Campo obrigatório',
  invalidEmail: 'Informe um e-mail válido',
  backToLogin: 'voltar ao login',
  rateLimited: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  showPassword: 'Mostrar senha',
  hidePassword: 'Ocultar senha',

  // Pedido do link
  requestTitle: 'Recuperar senha',
  requestSubtitle: 'Informe o e-mail cadastrado para receber o link.',
  emailLabel: 'E-mail',
  requestSubmit: 'enviar link',
  requestSubmitting: 'Enviando pedido',
  requestAccepted:
    'Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha em instantes.',
  requestAgain: 'enviar para outro e-mail ou tentar de novo',
  requestUnavailable: 'Não foi possível enviar o pedido agora. Tente novamente em instantes.',

  // Redefinição
  resetTitle: 'Redefinir senha',
  newPasswordLabel: 'nova senha',
  confirmationLabel: 'confirmar nova senha',
  resetSubmit: 'redefinir senha',
  resetSubmitting: 'Redefinindo senha',
  passwordsMismatch: 'As senhas não são iguais.',
  succeededTitle: 'Senha redefinida',
  succeeded: 'Senha redefinida com sucesso! Entre com a nova senha.',
  redirectNotice: 'Você será levado ao login em instantes.',
  goToLogin: 'ir para o login',
  invalidLinkTitle: 'Link inválido',
  missingLink: 'Link de redefinição inválido. Abra novamente o link do e-mail ou peça um novo.',
  rejectedLink: 'Este link de redefinição é inválido ou expirou.',
  requestNewLink: 'pedir um novo link',
  resetUnavailable: 'Não foi possível redefinir sua senha agora. Tente novamente em instantes.',
} as const;
