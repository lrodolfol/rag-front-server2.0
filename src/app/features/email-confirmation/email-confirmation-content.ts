/** Textos pt-BR e tempos da confirmação de e-mail (data-model §3, contracts/email-confirmation-ui.md). */
import { BRAND_NAME } from '../../core/branding/brand';
import { NavigationItem } from '../../core/layout/navigation-item';
import { AppPaths } from '../../core/routing/app-paths';

export const EMAIL_CONFIRMATION_PAGE_TITLE = `Confirmar e-mail — ${BRAND_NAME}`;

export const EMAIL_CONFIRMATION_TIMEOUT_MS = 15_000;
export const EMAIL_CONFIRMATION_REDIRECT_DELAY_MS = 3_000;

export const EMAIL_CONFIRMATION_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { label: 'início', icon: 'home', path: AppPaths.home },
];

export const EMAIL_CONFIRMATION_CONTENT = {
  // Mensagens padrão: usadas quando o serviço não envia um texto legível.
  confirmed: 'E-mail confirmado com sucesso! Você já pode entrar na sua conta.',
  alreadyConfirmed: 'Seu e-mail já foi confirmado. Você já pode entrar na sua conta.',
  invalidLink: 'Este link de confirmação é inválido ou expirou.',
  incompleteLink:
    'Link de confirmação inválido. Verifique se você copiou o link completo do e-mail.',
  unavailable: 'Não foi possível confirmar seu e-mail agora. Tente novamente em instantes.',
  confirming: 'Confirmando seu e-mail…',
  confirmedTitle: 'E-mail confirmado',
  alreadyConfirmedTitle: 'E-mail já confirmado',
  invalidLinkTitle: 'Link inválido',
  unavailableTitle: 'Serviço indisponível',
  redirectNotice: 'Você será levado ao login em instantes.',
  loginLabel: 'Ir para o login',
  retryLabel: 'Tentar novamente',
  homeLabel: 'Voltar para o início',
} as const;
