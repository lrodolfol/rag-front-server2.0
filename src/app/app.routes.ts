import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { guestGuard } from './core/auth/guest.guard';
import { BRAND_NAME } from './core/branding/brand';
import { AppPaths } from './core/routing/app-paths';
import { DEV_ROUTES } from './dev/dev.routes';
import { BUSINESS_EDIT_PAGE_TITLE } from './features/business-edit/business-edit-content';
import { BUSINESS_REGISTRATION_PAGE_TITLE } from './features/business-registration/business-registration-content';
import { EMAIL_CONFIRMATION_PAGE_TITLE } from './features/email-confirmation/email-confirmation-content';
import { LandingPage } from './features/landing/landing-page';
import {
  PASSWORD_RECOVERY_PAGE_TITLE,
  PASSWORD_RESET_PAGE_TITLE,
} from './features/password-recovery/password-recovery-content';
import { passwordResetLinkGuard } from './features/password-recovery/reset/guards/password-reset-link.guard';

export const routes: Routes = [
  {
    path: AppPaths.home,
    pathMatch: 'full',
    title: `${BRAND_NAME} — diretório local com IA`,
    // Carregamento imediato (não lazy): é a página de entrada e evita uma ida extra à rede antes do LCP (SC-003).
    component: LandingPage,
  },
  {
    // Links públicos (landing, chatbot) continuam válidos e passam pelo `authGuard` do destino.
    path: AppPaths.registerBusiness,
    pathMatch: 'full',
    redirectTo: AppPaths.newBusiness,
  },
  {
    path: AppPaths.chatbot,
    title: `Chatbot — ${BRAND_NAME}`,
    loadComponent: () =>
      import('./features/chatbot/chatbot-page').then((module) => module.ChatbotPage),
  },
  {
    path: AppPaths.register,
    title: `Cadastro — ${BRAND_NAME}`,
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/register/register-page').then((module) => module.RegisterPage),
  },
  {
    path: AppPaths.login,
    title: `Login — ${BRAND_NAME}`,
    canActivate: [guestGuard],
    loadComponent: () => import('./features/login/login-page').then((module) => module.LoginPage),
  },
  {
    path: AppPaths.dashboard,
    title: `Meus negócios — ${BRAND_NAME}`,
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard-page').then((module) => module.DashboardPage),
  },
  {
    // Rota irmã de `dashboard` (não filha): a página do dashboard não vira layout (research R-04).
    path: AppPaths.newBusiness,
    title: BUSINESS_REGISTRATION_PAGE_TITLE,
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/business-registration/business-registration-page').then(
        (module) => module.BusinessRegistrationPage,
      ),
  },
  {
    // Rota irmã de `dashboard`, como `dashboard/new` (feature 010).
    path: AppPaths.editBusiness,
    title: BUSINESS_EDIT_PAGE_TITLE,
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/business-edit/business-edit-page').then(
        (module) => module.BusinessEditPage,
      ),
  },
  {
    // Endereço antigo do "Editar": continua válido e passa pelo `authGuard` do destino.
    path: AppPaths.legacyEditBusiness,
    pathMatch: 'full',
    redirectTo: AppPaths.editBusiness,
  },
  {
    // A exclusão acontece no próprio `/dashboard` (feature 009); links antigos continuam válidos.
    path: AppPaths.deleteBusiness,
    pathMatch: 'full',
    redirectTo: AppPaths.dashboard,
  },
  {
    // Link do e-mail de confirmação, montado pelo back-end (research R-01). Pública: sem guard.
    path: AppPaths.emailConfirmation,
    title: EMAIL_CONFIRMATION_PAGE_TITLE,
    loadComponent: () =>
      import('./features/email-confirmation/email-confirmation-page').then(
        (module) => module.EmailConfirmationPage,
      ),
  },
  {
    // Link cortado sem o segredo: a página mostra "link inválido" sem chamar a API (FR-003).
    path: AppPaths.incompleteEmailConfirmation,
    title: EMAIL_CONFIRMATION_PAGE_TITLE,
    loadComponent: () =>
      import('./features/email-confirmation/email-confirmation-page').then(
        (module) => module.EmailConfirmationPage,
      ),
  },
  {
    path: AppPaths.forgotPassword,
    title: PASSWORD_RECOVERY_PAGE_TITLE,
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/password-recovery/request/password-recovery-page').then(
        (module) => module.PasswordRecoveryPage,
      ),
  },
  {
    // Link do e-mail: o guard guarda os dados e sempre redireciona para `reset-password`.
    path: AppPaths.passwordResetLink,
    canActivate: [passwordResetLinkGuard],
    children: [],
  },
  {
    path: AppPaths.incompletePasswordResetLink,
    canActivate: [passwordResetLinkGuard],
    children: [],
  },
  {
    // Pública e sem `guestGuard`: o cliente logado também redefine a senha pelo link.
    path: AppPaths.resetPassword,
    title: PASSWORD_RESET_PAGE_TITLE,
    loadComponent: () =>
      import('./features/password-recovery/reset/password-reset-page').then(
        (module) => module.PasswordResetPage,
      ),
  },
  ...DEV_ROUTES,
];
