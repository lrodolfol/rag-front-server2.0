import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { NavigationItem } from '../../../core/layout/navigation-item';
import { SiteHeader } from '../../../core/layout/site-header/site-header';
import { AppPaths, toRouterLink } from '../../../core/routing/app-paths';
import {
  PASSWORD_RECOVERY_CONTENT,
  PASSWORD_RECOVERY_NAVIGATION_ITEMS,
} from '../password-recovery-content';
import { PasswordResetForm } from './password-reset-form/password-reset-form';
import { PasswordResetLinkHolder } from './services/password-reset-link.holder';
import { PasswordResetStore } from './state/password-reset.store';

@Component({
  selector: 'app-password-reset-page',
  imports: [SiteHeader, PasswordResetForm, MatButton, MatIcon, RouterLink],
  providers: [PasswordResetStore],
  templateUrl: './password-reset-page.html',
  styleUrl: './password-reset-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordResetPage {
  protected readonly store = inject(PasswordResetStore);
  protected readonly content = PASSWORD_RECOVERY_CONTENT;
  protected readonly navigationItems: readonly NavigationItem[] =
    PASSWORD_RECOVERY_NAVIGATION_ITEMS;
  protected readonly forgotPasswordLink = toRouterLink(AppPaths.forgotPassword);

  constructor() {
    // O link vai direto ao store: não fica em nenhum campo do componente (FR-016).
    this.store.start(inject(PasswordResetLinkHolder).take());
  }
}
