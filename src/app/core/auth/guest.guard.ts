import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppPaths, toRouterLink } from '../routing/app-paths';
import { AuthSessionService } from './auth-session.service';

/**
 * Libera `/login` e `/register` só para quem não tem sessão ativa (contracts/routes.md); com sessão,
 * redireciona para `/dashboard`. Mesmo critério do `authGuard` (`read()`), então os dois guards são
 * complementares e não há laço (FR-005). `UrlTree` simples, sem `replaceUrl`: com a atualização de
 * URL adiada (padrão), `/login` nunca entra no histórico, e `replaceUrl` apagaria a página anterior
 * (research R-03, FR-006).
 */
export const guestGuard: CanActivateFn = () =>
  inject(AuthSessionService).read() === null ||
  inject(Router).createUrlTree([toRouterLink(AppPaths.dashboard)]);
