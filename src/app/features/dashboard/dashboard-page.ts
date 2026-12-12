import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  Injector,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { AuthRedirectService } from '../../core/auth/auth-redirect.service';
import { HeaderAction } from '../../core/layout/header-action';
import { NavigationItem } from '../../core/layout/navigation-item';
import { SiteHeader } from '../../core/layout/site-header/site-header';
import { AppPaths, toRouterLink } from '../../core/routing/app-paths';
import { BusinessCard } from './business-card/business-card';
import { BusinessEmptyState } from './business-empty-state/business-empty-state';
import { ChatbotPreviewCard } from './chatbot-preview-card/chatbot-preview-card';
import {
  DASHBOARD_HEADING,
  DASHBOARD_NAVIGATION_ITEMS,
  DASHBOARD_SUBHEADING,
  LOAD_ERROR_TEXT,
  LOADING_TEXT,
  NEW_BUSINESS_LABEL,
  RETRY_LABEL,
  SIGN_OUT_HEADER_ACTION,
} from './dashboard-content';
import {
  DELETE_BUSINESS_DIALOG_TITLE_ID,
  DeleteBusinessDialog,
  DeleteBusinessDialogData,
} from './delete-business-dialog/delete-business-dialog';
import { BusinessDeletionStatus } from './models/business-deletion-status';
import { toGreeting } from './services/client-greeting.mapper';
import { DashboardStore } from './state/dashboard.store';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    SiteHeader,
    MatProgressSpinner,
    MatButton,
    MatIcon,
    RouterLink,
    BusinessCard,
    BusinessEmptyState,
    ChatbotPreviewCard,
  ],
  // Um store por visita à página: o estado morre com ela e a requisição pendente é cancelada.
  providers: [DashboardStore],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  protected readonly store = inject(DashboardStore);
  private readonly authRedirect = inject(AuthRedirectService);
  private readonly dialog = inject(MatDialog);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly businessCard = viewChild(BusinessCard);
  private readonly emptyState = viewChild(BusinessEmptyState);
  private readonly retryButton = viewChild('retryButton', { read: MatButton });
  private deleteDialogRef: MatDialogRef<DeleteBusinessDialog> | null = null;

  protected readonly navigationItems: readonly NavigationItem[] = DASHBOARD_NAVIGATION_ITEMS;
  protected readonly headerActions: readonly HeaderAction[] = [SIGN_OUT_HEADER_ACTION];
  protected readonly heading = DASHBOARD_HEADING;
  protected readonly subheading = DASHBOARD_SUBHEADING;
  protected readonly newBusinessLabel = NEW_BUSINESS_LABEL;
  protected readonly loadingText = LOADING_TEXT;
  protected readonly loadErrorText = LOAD_ERROR_TEXT;
  protected readonly retryLabel = RETRY_LABEL;
  protected readonly newBusinessLink = toRouterLink(AppPaths.newBusiness);

  /** "Novo negócio" só para quem ainda não tem negócio (1 negócio por cliente). */
  protected readonly showNewBusinessAction = computed(() => this.store.status() === 'empty');

  /** Saudação só com os dados carregados (com ou sem negócio); nunca em carregando/erro (FR-003/FR-004). */
  protected readonly greeting = computed(() => {
    const status = this.store.status();
    return status === 'loaded' || status === 'empty'
      ? toGreeting(this.store.clientFirstName())
      : null;
  });

  constructor() {
    this.store.load();
    // O diálogo segue o `deletionStatus` do store: abre ao sair de `idle` e fecha ao voltar (FR-006).
    effect(() => {
      const status = this.store.deletionStatus();
      untracked(() => this.syncDeleteDialog(status));
    });
    this.destroyRef.onDestroy(() => this.deleteDialogRef?.close());
  }

  protected retry(): void {
    this.store.load();
  }

  protected signOut(): void {
    this.authRedirect.signOut();
  }

  private syncDeleteDialog(status: BusinessDeletionStatus): void {
    if (status !== 'idle' && this.deleteDialogRef === null) {
      this.openDeleteDialog();
    } else if (status === 'idle' && this.deleteDialogRef !== null) {
      this.deleteDialogRef.close();
      this.deleteDialogRef = null;
    }
  }

  private openDeleteDialog(): void {
    const business = this.store.business();
    if (business === null) {
      return;
    }
    this.deleteDialogRef = this.dialog.open<DeleteBusinessDialog, DeleteBusinessDialogData>(
      DeleteBusinessDialog,
      {
        data: { businessName: business.name },
        // Sempre travado: Esc e clique fora são repassados ao store pelo próprio diálogo.
        disableClose: true,
        // Dá ao diálogo o `DashboardStore` desta página.
        viewContainerRef: this.viewContainerRef,
        width: '440px',
        maxWidth: 'calc(100vw - 32px)',
        ariaLabelledBy: DELETE_BUSINESS_DIALOG_TITLE_ID,
        restoreFocus: false,
      },
    );
    this.deleteDialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.focusAfterDeletion());
  }

  /** O destino do foco depende do desfecho e só existe depois da próxima renderização (FR-016). */
  private focusAfterDeletion(): void {
    afterNextRender(
      () => {
        const status = this.store.status();
        if (status === 'loaded') {
          this.businessCard()?.focusDeleteAction();
        } else if (status === 'empty') {
          this.emptyState()?.focusRegisterAction();
        } else if (status === 'failed') {
          this.retryButton()?.focus('program');
        }
      },
      { injector: this.injector },
    );
  }
}
