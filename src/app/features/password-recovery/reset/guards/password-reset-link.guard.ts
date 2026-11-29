import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppPaths, toRouterLink } from '../../../../core/routing/app-paths';
import { toSecretLink } from '../../../../core/routing/secret-link.mapper';
import { PasswordResetLinkHolder } from '../services/password-reset-link.holder';

/**
 * Guarda os dados do link em memória e redireciona para `/reset-password`, tirando-os do endereço
 * e do histórico antes de a página abrir (FR-008). Não controla acesso: o link é público.
 */
export const passwordResetLinkGuard: CanActivateFn = (route) => {
  inject(PasswordResetLinkHolder).set(toSecretLink(route.paramMap));
  return inject(Router).createUrlTree([toRouterLink(AppPaths.resetPassword)]);
};
