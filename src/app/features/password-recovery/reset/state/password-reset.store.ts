import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, map, of, timeout, timer } from 'rxjs';
import { AuthApiService } from '../../../../core/auth/auth-api.service';
import { AuthSessionService } from '../../../../core/auth/auth-session.service';
import { AppPaths, toRouterLink } from '../../../../core/routing/app-paths';
import { SecretLink } from '../../../../core/routing/secret-link';
import {
  PASSWORD_RECOVERY_CONTENT,
  PASSWORD_REQUEST_TIMEOUT_MS,
  PASSWORD_RESET_REDIRECT_DELAY_MS,
} from '../../password-recovery-content';
import { PasswordResetFailure } from '../models/password-reset-failure';
import { PasswordResetRequestDto } from '../models/password-reset-request.dto';
import { PasswordResetResult } from '../models/password-reset-result';
import { PasswordResetStatus } from '../models/password-reset-status';
import {
  errorToPasswordResetResult,
  toPasswordResetResult,
} from '../services/password-reset-result.mapper';

/**
 * Estado e regras da troca de senha. Provido pela página: sair dela cancela a requisição e o
 * redirecionamento. O link só existe aqui, em memória (FR-016).
 */
@Injectable()
export class PasswordResetStore {
  private readonly api = inject(AuthApiService);
  private readonly session = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private readonly statusState = signal<PasswordResetStatus>('idle');
  private readonly messageState = signal<string | null>(null);
  private readonly failureState = signal<PasswordResetFailure | null>(null);

  readonly status = this.statusState.asReadonly();
  readonly message = this.messageState.asReadonly();
  readonly failure = this.failureState.asReadonly();
  readonly isSubmitting = computed(() => this.status() === 'submitting');

  private link: SecretLink | null = null;

  start(link: SecretLink | null): void {
    if (link === null) {
      this.finishWithInvalidLink(PASSWORD_RECOVERY_CONTENT.missingLink);
      return;
    }
    this.link = link;
  }

  submit(request: PasswordResetRequestDto): void {
    if (this.link === null || this.isSubmitting()) {
      return;
    }
    this.failureState.set(null);
    this.statusState.set('submitting');

    this.api
      .resetPassword(this.link, request)
      .pipe(
        timeout(PASSWORD_REQUEST_TIMEOUT_MS),
        map(toPasswordResetResult),
        catchError((error: unknown) => of(errorToPasswordResetResult(error))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => this.apply(result));
  }

  goToLogin(): void {
    this.router
      .navigateByUrl(toRouterLink(AppPaths.login), { replaceUrl: true })
      .catch(() => undefined);
  }

  private apply(result: PasswordResetResult): void {
    switch (result.kind) {
      case 'succeeded':
        this.succeed(result.message);
        return;
      case 'link-rejected':
        this.finishWithInvalidLink(result.message);
        return;
      default:
        this.failureState.set(result);
        this.statusState.set('failed');
    }
  }

  /** A sessão desta aba é encerrada só quando a troca é aceita (FR-012). */
  private succeed(message: string): void {
    this.session.clear();
    this.link = null;
    this.messageState.set(message);
    this.statusState.set('succeeded');
    timer(PASSWORD_RESET_REDIRECT_DELAY_MS)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.goToLogin());
  }

  private finishWithInvalidLink(message: string): void {
    this.link = null;
    this.messageState.set(message);
    this.statusState.set('invalid-link');
  }
}
