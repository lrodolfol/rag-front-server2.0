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
import { PasswordRecoveryForm } from './password-recovery-form/password-recovery-form';
import { PasswordRecoveryStore } from './state/password-recovery.store';

@Component({
  selector: 'app-password-recovery-page',
  imports: [SiteHeader, PasswordRecoveryForm, MatButton, MatIcon, RouterLink],
  providers: [PasswordRecoveryStore],
  templateUrl: './password-recovery-page.html',
  styleUrl: './password-recovery-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordRecoveryPage {
  protected readonly store = inject(PasswordRecoveryStore);
  protected readonly content = PASSWORD_RECOVERY_CONTENT;
  protected readonly navigationItems: readonly NavigationItem[] =
    PASSWORD_RECOVERY_NAVIGATION_ITEMS;
  protected readonly loginLink = toRouterLink(AppPaths.login);
}
