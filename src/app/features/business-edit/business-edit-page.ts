import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { AuthRedirectService } from '../../core/auth/auth-redirect.service';
import { HeaderAction } from '../../core/layout/header-action';
import { NavigationItem } from '../../core/layout/navigation-item';
import { SiteHeader } from '../../core/layout/site-header/site-header';
import { AppPaths, toRouterLink } from '../../core/routing/app-paths';
import { PAGE_SUBHEADING } from '../business-form/business-form-content';
import { DASHBOARD_NAVIGATION_ITEMS, SIGN_OUT_HEADER_ACTION } from '../dashboard/dashboard-content';
import { LOAD_ERROR_TEXT, LOADING_TEXT, PAGE_HEADING, RETRY_LABEL } from './business-edit-content';
import { BusinessEditForm } from './business-edit-form/business-edit-form';
import { BusinessEditStore } from './state/business-edit.store';

@Component({
  selector: 'app-business-edit-page',
  imports: [NgTemplateOutlet, SiteHeader, MatButton, MatProgressSpinner, BusinessEditForm],
  // Um store por visita à página: a carga roda em toda forma de acesso (URL, link, F5).
  providers: [BusinessEditStore],
  templateUrl: './business-edit-page.html',
  styleUrl: './business-edit-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessEditPage {
  protected readonly store = inject(BusinessEditStore);
  private readonly authRedirect = inject(AuthRedirectService);
  private readonly router = inject(Router);

  protected readonly navigationItems: readonly NavigationItem[] = DASHBOARD_NAVIGATION_ITEMS;
  protected readonly headerActions: readonly HeaderAction[] = [SIGN_OUT_HEADER_ACTION];
  protected readonly heading = PAGE_HEADING;
  protected readonly subheading = PAGE_SUBHEADING;
  protected readonly loadingText = LOADING_TEXT;
  protected readonly loadErrorText = LOAD_ERROR_TEXT;
  protected readonly retryLabel = RETRY_LABEL;

  constructor() {
    this.store.load();
  }

  protected retry(): void {
    this.store.load();
  }

  protected goToDashboard(): void {
    void this.router.navigateByUrl(toRouterLink(AppPaths.dashboard)).catch(() => undefined);
  }

  protected signOut(): void {
    this.authRedirect.signOut();
  }
}
