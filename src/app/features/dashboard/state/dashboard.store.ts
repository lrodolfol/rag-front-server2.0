import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, finalize, map, Observable, of, switchMap, timeout } from 'rxjs';
import { AuthRedirectService } from '../../../core/auth/auth-redirect.service';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { FeedbackSnackbarService } from '../../../core/feedback/feedback-snackbar.service';
import { FeedbackType } from '../../../core/feedback/feedback-type';
import {
  DASHBOARD_TIMEOUT_MS,
  DELETE_FAILURE_MESSAGE,
  DELETE_SUCCESS_MESSAGE,
  SNACKBAR_CLOSE_LABEL,
} from '../dashboard-content';
import { Business } from '../../../core/business/business';
import { BusinessLoadResult } from '../../../core/business/business-load-result';
import { DashboardStatus } from '../models/dashboard-status';
import { BusinessDeletionResult } from '../models/business-deletion-result';
import { BusinessDeletionStatus } from '../models/business-deletion-status';
import { BusinessApiService } from '../../../core/business/business-api.service';
import {
  errorToBusinessLoadResult,
  toBusinessLoadResult,
} from '../../../core/business/business-response.mapper';
import {
  errorToBusinessDeletionResult,
  toBusinessDeletionResult,
} from '../services/business-deletion-result.mapper';
import { toClientFirstName } from '../services/client-greeting.mapper';

const STATUS_BY_RESULT: Readonly<Record<BusinessLoadResult['kind'], DashboardStatus>> = {
  found: 'loaded',
  'not-found': 'empty',
  invalid: 'failed',
};

/** Uma resposta do `GET` alimenta o negócio e o primeiro nome da saudação (feature 015). */
interface DashboardLoad {
  readonly result: BusinessLoadResult;
  readonly clientFirstName: string | null;
}

/** Desfecho da exclusão: só um `DELETE` aceito leva ao `GET` de verificação (research R-03). */
type DeletionOutcome = { deletion: 'failed' } | { deletion: 'deleted'; load: DashboardLoad };

interface Feedback {
  readonly message: string;
  readonly type: FeedbackType;
}

const FAILURE_FEEDBACK: Feedback = { message: DELETE_FAILURE_MESSAGE, type: 'error' };

/** Mensagem breve por resultado da verificação; `invalid` usa o estado de erro da página (FR-012). */
const FEEDBACK_BY_VERIFICATION: Readonly<Record<BusinessLoadResult['kind'], Feedback | null>> = {
  'not-found': { message: DELETE_SUCCESS_MESSAGE, type: 'success' },
  found: FAILURE_FEEDBACK,
  invalid: null,
};

/**
 * Estado da área do cliente (data-model.md, "Transições"). Provido pela página: o estado morre com
 * ela e a requisição pendente é cancelada. Todo erro vira estado — nada chega ao console.
 */
@Injectable()
export class DashboardStore {
  private readonly api = inject(BusinessApiService);
  private readonly session = inject(AuthSessionService);
  private readonly authRedirect = inject(AuthRedirectService);
  private readonly snackbar = inject(FeedbackSnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly statusState = signal<DashboardStatus>('loading');
  private readonly businessState = signal<Business | null>(null);
  /** Só em memória: nunca vai para storage nem para logs (FR-009). */
  private readonly clientFirstNameState = signal<string | null>(null);
  private readonly deletionStatusState = signal<BusinessDeletionStatus>('idle');
  private requestInFlight = false;

  readonly status = this.statusState.asReadonly();
  readonly business = this.businessState.asReadonly();
  readonly clientFirstName = this.clientFirstNameState.asReadonly();
  readonly deletionStatus = this.deletionStatusState.asReadonly();

  load(): void {
    if (this.requestInFlight) {
      return;
    }
    const session = this.session.read();
    if (session === null) {
      this.authRedirect.redirectToLogin();
      return;
    }
    this.requestInFlight = true;
    this.statusState.set('loading');
    this.businessState.set(null);
    this.clientFirstNameState.set(null);

    this.fetchBusiness(session.clientId)
      .pipe(
        // O interceptor pode completar sem emitir (401): libera novas tentativas mesmo assim.
        finalize(() => (this.requestInFlight = false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => this.apply(result));
  }

  /** Lixeira: abre a confirmação só com um negócio exibido e nenhuma exclusão em curso. */
  requestDeletion(): void {
    if (
      this.deletionStatusState() === 'idle' &&
      this.statusState() === 'loaded' &&
      this.businessState() !== null
    ) {
      this.deletionStatusState.set('confirming');
    }
  }

  /** Cancelar, Esc ou clique fora: só vale antes de "Remover" (FR-006). */
  cancelDeletion(): void {
    if (this.deletionStatusState() === 'confirming') {
      this.deletionStatusState.set('idle');
    }
  }

  /** "Remover": envia um único `DELETE` por confirmação (SC-005). */
  confirmDeletion(): void {
    if (this.deletionStatusState() !== 'confirming') {
      return;
    }
    const session = this.session.read();
    if (session === null) {
      this.deletionStatusState.set('idle');
      this.authRedirect.redirectToLogin();
      return;
    }
    this.deletionStatusState.set('deleting');
    this.deleteBusiness(session.clientId);
  }

  private fetchBusiness(clientId: number): Observable<DashboardLoad> {
    return this.api.getClientBusiness(clientId).pipe(
      map((response): DashboardLoad => ({
        result: toBusinessLoadResult(response),
        clientFirstName: toClientFirstName(response),
      })),
      timeout(DASHBOARD_TIMEOUT_MS),
      catchError((error: unknown) =>
        of<DashboardLoad>({ result: errorToBusinessLoadResult(error), clientFirstName: null }),
      ),
    );
  }

  private deleteBusiness(clientId: number): void {
    this.api
      .deleteClientBusiness(clientId)
      .pipe(
        map(toBusinessDeletionResult),
        timeout(DASHBOARD_TIMEOUT_MS),
        catchError((error: unknown) => of(errorToBusinessDeletionResult(error))),
        switchMap((deletion) => this.verifyDeletion(clientId, deletion)),
        // Qualquer término (inclusive 401 sem emissão e destruição) devolve a `idle` (SC-004).
        finalize(() => this.deletionStatusState.set('idle')),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((outcome) => this.applyDeletionOutcome(outcome));
  }

  /** A palavra final é do `GET`: a página não volta a `loading` durante a verificação. */
  private verifyDeletion(
    clientId: number,
    deletion: BusinessDeletionResult,
  ): Observable<DeletionOutcome> {
    if (deletion === 'failed') {
      return of({ deletion });
    }
    return this.fetchBusiness(clientId).pipe(map((load) => ({ deletion, load })));
  }

  private applyDeletionOutcome(outcome: DeletionOutcome): void {
    if (outcome.deletion === 'failed') {
      this.notify(FAILURE_FEEDBACK);
      return;
    }
    this.apply(outcome.load);
    const feedback = FEEDBACK_BY_VERIFICATION[outcome.load.result.kind];
    if (feedback !== null) {
      this.notify(feedback);
    }
  }

  private notify({ message, type }: Feedback): void {
    this.snackbar.open(message, type, SNACKBAR_CLOSE_LABEL);
  }

  private apply({ result, clientFirstName }: DashboardLoad): void {
    this.businessState.set(result.kind === 'found' ? result.business : null);
    this.clientFirstNameState.set(clientFirstName);
    this.statusState.set(STATUS_BY_RESULT[result.kind]);
  }
}
