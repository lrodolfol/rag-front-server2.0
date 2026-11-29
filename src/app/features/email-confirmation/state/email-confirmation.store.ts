import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, map, of, timeout, timer } from 'rxjs';
import { AuthApiService } from '../../../core/auth/auth-api.service';
import { AppPaths, toRouterLink } from '../../../core/routing/app-paths';
import {
  EMAIL_CONFIRMATION_CONTENT,
  EMAIL_CONFIRMATION_REDIRECT_DELAY_MS,
  EMAIL_CONFIRMATION_TIMEOUT_MS,
} from '../email-confirmation-content';
import { ConfirmationLink } from '../models/confirmation-link';
import { EmailConfirmationResult } from '../models/email-confirmation-result';
import { EmailConfirmationStatus } from '../models/email-confirmation-status';
import {
  errorToEmailConfirmationResult,
  toEmailConfirmationResult,
} from '../services/email-confirmation-result.mapper';

/**
 * Estado e regras da confirmação de e-mail. Provido pela página: uma instância por visita, e sair
 * da página cancela a requisição e o redirecionamento. O link só existe aqui, em memória (FR-013).
 */
@Injectable()
export class EmailConfirmationStore {
  private readonly api = inject(AuthApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly statusState = signal<EmailConfirmationStatus>('confirming');
  private readonly messageState = signal<string | null>(null);

  readonly status = this.statusState.asReadonly();
  readonly message = this.messageState.asReadonly();
  readonly isConfirming = computed(() => this.status() === 'confirming');
  readonly canRetry = computed(() => this.status() === 'unavailable');

  private link: ConfirmationLink | null = null;
  // Separado do status: o estado inicial já é `confirming`, antes de qualquer envio.
  private isRequestInFlight = false;

  start(link: ConfirmationLink | null): void {
    if (link === null) {
      this.statusState.set('invalid-link');
      this.messageState.set(EMAIL_CONFIRMATION_CONTENT.incompleteLink);
      return;
    }
    this.link = link;
    this.confirm();
  }

  /** Única porta de envio; uma requisição por vez (FR-011). */
  confirm(): void {
    if (this.link === null || this.isRequestInFlight) {
      return;
    }
    this.isRequestInFlight = true;
    this.statusState.set('confirming');
    this.messageState.set(null);

    this.api
      .confirmEmail(this.link)
      .pipe(
        timeout(EMAIL_CONFIRMATION_TIMEOUT_MS),
        map(toEmailConfirmationResult),
        catchError((error: unknown) => of(errorToEmailConfirmationResult(error))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => this.apply(result));
  }

  goToLogin(): void {
    this.router
      .navigateByUrl(toRouterLink(AppPaths.login), { replaceUrl: true })
      .catch(() => undefined);
  }

  private apply(result: EmailConfirmationResult): void {
    this.isRequestInFlight = false;
    this.statusState.set(result.kind);
    this.messageState.set(result.message);
    if (result.kind === 'confirmed') {
      this.scheduleLoginRedirect();
    }
  }

  private scheduleLoginRedirect(): void {
    timer(EMAIL_CONFIRMATION_REDIRECT_DELAY_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.goToLogin());
  }
}
