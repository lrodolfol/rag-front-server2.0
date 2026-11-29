import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NavigationItem } from '../../core/layout/navigation-item';
import { SiteHeader } from '../../core/layout/site-header/site-header';
import { AppPaths, toRouterLink } from '../../core/routing/app-paths';
import {
  EMAIL_CONFIRMATION_CONTENT,
  EMAIL_CONFIRMATION_NAVIGATION_ITEMS,
} from './email-confirmation-content';
import { toConfirmationLink } from './services/confirmation-link.mapper';
import { EmailConfirmationStore } from './state/email-confirmation.store';

@Component({
  selector: 'app-email-confirmation-page',
  imports: [SiteHeader, MatButton, MatIcon, MatProgressSpinner, RouterLink],
  // Um store por visita à página: o estado morre com ela e o que estiver pendente é cancelado.
  providers: [EmailConfirmationStore],
  templateUrl: './email-confirmation-page.html',
  styleUrl: './email-confirmation-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmailConfirmationPage {
  protected readonly store = inject(EmailConfirmationStore);
  protected readonly content = EMAIL_CONFIRMATION_CONTENT;
  protected readonly navigationItems: readonly NavigationItem[] =
    EMAIL_CONFIRMATION_NAVIGATION_ITEMS;
  protected readonly homeLink = toRouterLink(AppPaths.home);

  constructor() {
    // Os valores do link vão direto ao store: não ficam em nenhum campo do componente (FR-013).
    this.store.start(toConfirmationLink(inject(ActivatedRoute).snapshot.paramMap));
  }
}
