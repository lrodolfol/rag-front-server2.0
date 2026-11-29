import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, map, of, timeout } from 'rxjs';
import { AuthApiService } from '../../../../core/auth/auth-api.service';
import { PASSWORD_REQUEST_TIMEOUT_MS } from '../../password-recovery-content';
import { PasswordRecoveryFailure } from '../models/password-recovery-failure';
import { PasswordRecoveryResult } from '../models/password-recovery-result';
import { PasswordRecoveryStatus } from '../models/password-recovery-status';
import {
  errorToPasswordRecoveryResult,
  toPasswordRecoveryResult,
} from '../services/password-recovery-result.mapper';

/**
 * Estado e regras do pedido do link. Provido pela página: o estado morre com ela e sair da página
 * cancela a requisição.
 */
@Injectable()
export class PasswordRecoveryStore {
  private readonly api = inject(AuthApiService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly statusState = signal<PasswordRecoveryStatus>('idle');
  private readonly messageState = signal<string | null>(null);
  private readonly failureState = signal<PasswordRecoveryFailure | null>(null);

  readonly status = this.statusState.asReadonly();
  readonly message = this.messageState.asReadonly();
  readonly failure = this.failureState.asReadonly();
  readonly isSubmitting = computed(() => this.status() === 'submitting');
  readonly formErrorMessage = computed(() => this.failure()?.message ?? null);

  submit(email: string): void {
    if (this.isSubmitting()) {
      return;
    }
    this.failureState.set(null);
    this.statusState.set('submitting');

    this.api
      .requestPasswordRecovery({ email: email.trim() })
      .pipe(
        timeout(PASSWORD_REQUEST_TIMEOUT_MS),
        map(toPasswordRecoveryResult),
        catchError((error: unknown) => of(errorToPasswordRecoveryResult(error))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => this.apply(result));
  }

  reset(): void {
    this.statusState.set('idle');
    this.messageState.set(null);
    this.failureState.set(null);
  }

  private apply(result: PasswordRecoveryResult): void {
    if (result.kind === 'sent') {
      this.messageState.set(result.message);
    } else {
      this.failureState.set(result.failure);
    }
    this.statusState.set(result.kind);
  }
}
