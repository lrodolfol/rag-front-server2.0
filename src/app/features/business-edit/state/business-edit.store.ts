import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, defaultIfEmpty, finalize, map, Observable, of, timeout } from 'rxjs';
import { parseApiResponseBody } from '../../../core/api/api-response-body';
import { AuthRedirectService } from '../../../core/auth/auth-redirect.service';
import { AuthSessionService } from '../../../core/auth/auth-session.service';
import { BusinessApiService } from '../../../core/business/business-api.service';
import { FeedbackSnackbarService } from '../../../core/feedback/feedback-snackbar.service';
import { FeedbackType } from '../../../core/feedback/feedback-type';
import { AppPaths, toRouterLink } from '../../../core/routing/app-paths';
import { BusinessFormInput } from '../../business-form/models/business-form-input';
import { BusinessFormValue } from '../../business-form/models/business-form-value';
import { toBusinessRequestDto } from '../../business-form/services/business-form-input.mapper';
import {
  BUSINESS_EDIT_TIMEOUT_MS,
  NOT_FOUND_TEXT,
  SNACKBAR_CLOSE_LABEL,
  UPDATE_SUCCESS_TEXT,
} from '../business-edit-content';
import { BusinessEditFailure } from '../models/business-edit-failure';
import { BusinessEditLoadResult } from '../models/business-edit-load-result';
import { BusinessEditStatus } from '../models/business-edit-status';
import {
  businessEditFailureMessage,
  mapBusinessEditError,
} from '../services/business-edit-error.mapper';
import {
  errorToBusinessEditLoadResult,
  toBusinessEditLoadResult,
} from '../services/business-edit-load.mapper';

/** `interrupted`: o interceptor completou sem emitir (401) — a tela vai para `/login`. */
type SubmitOutcome =
  | { readonly kind: 'succeeded' }
  | { readonly kind: 'interrupted' }
  | BusinessEditFailure;

const SUCCEEDED: SubmitOutcome = { kind: 'succeeded' };
const INTERRUPTED: SubmitOutcome = { kind: 'interrupted' };
const GENERIC_FAILURE: SubmitOutcome = { kind: 'generic' };

const LOAD_ALLOWED: ReadonlySet<BusinessEditStatus> = new Set(['loading', 'load-failed']);
const SUBMIT_ALLOWED: ReadonlySet<BusinessEditStatus> = new Set(['ready', 'submit-failed']);
const FORM_VISIBLE: ReadonlySet<BusinessEditStatus> = new Set([
  'ready',
  'submitting',
  'submit-failed',
]);

/**
 * Estado da edição do negócio (data-model.md §9). Provido pela página: o estado morre com ela e a
 * requisição pendente é cancelada. Todo erro vira estado — nada chega ao console.
 */
@Injectable()
export class BusinessEditStore {
  private readonly api = inject(BusinessApiService);
  private readonly session = inject(AuthSessionService);
  private readonly authRedirect = inject(AuthRedirectService);
  private readonly router = inject(Router);
  private readonly snackbar = inject(FeedbackSnackbarService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly statusState = signal<BusinessEditStatus>('loading');
  private readonly initialValueState = signal<BusinessFormValue | null>(null);
  private readonly failureMessageState = signal<string | null>(null);
  private requestInFlight = false;

  readonly status = this.statusState.asReadonly();
  /** Valores carregados: base da comparação "há alterações?"; nunca muda após a carga. */
  readonly initialValue = this.initialValueState.asReadonly();
  readonly failureMessage = this.failureMessageState.asReadonly();
  readonly isSubmitting = computed(() => this.statusState() === 'submitting');
  readonly showForm = computed(() => FORM_VISIBLE.has(this.statusState()));

  /** Carrega o negócio do cliente (só então o formulário aparece). Também é o "Tentar novamente". */
  load(): void {
    const clientId = this.startRequest(LOAD_ALLOWED);
    if (clientId === null) {
      return;
    }
    this.statusState.set('loading');
    this.guard(
      this.api.getClientBusiness(clientId).pipe(
        map((response: unknown) => toBusinessEditLoadResult(response)),
        timeout(BUSINESS_EDIT_TIMEOUT_MS),
        catchError((error: unknown) => of(errorToBusinessEditLoadResult(error))),
      ),
    ).subscribe((result) => this.applyLoad(result));
  }

  submit(input: BusinessFormInput): void {
    const clientId = this.startRequest(SUBMIT_ALLOWED);
    if (clientId === null) {
      return;
    }
    this.failureMessageState.set(null);
    this.statusState.set('submitting');
    this.guard(
      this.api.updateClientBusiness(clientId, toBusinessRequestDto(input)).pipe(
        map((response: unknown) => (isRejected(response) ? GENERIC_FAILURE : SUCCEEDED)),
        timeout(BUSINESS_EDIT_TIMEOUT_MS),
        catchError((error: unknown) => of(mapBusinessEditError(error))),
        defaultIfEmpty(INTERRUPTED),
      ),
    ).subscribe((outcome) => this.applySubmit(outcome));
  }

  /** Trava contra requisições simultâneas; devolve o `clientId` da sessão ou `null` se recusado. */
  private startRequest(allowed: ReadonlySet<BusinessEditStatus>): number | null {
    if (this.requestInFlight || !allowed.has(this.statusState())) {
      return null;
    }
    const session = this.session.read();
    if (session === null) {
      this.authRedirect.redirectToLogin();
      return null;
    }
    this.requestInFlight = true;
    return session.clientId;
  }

  private guard<T>(source: Observable<T>): Observable<T> {
    return source.pipe(
      // O interceptor pode completar sem emitir (401): libera a trava mesmo assim.
      finalize(() => (this.requestInFlight = false)),
      takeUntilDestroyed(this.destroyRef),
    );
  }

  private applyLoad(result: BusinessEditLoadResult): void {
    switch (result.kind) {
      case 'found':
        this.initialValueState.update((current) => current ?? result.value);
        this.statusState.set('ready');
        return;
      case 'not-found':
        this.goToDashboard();
        return;
      case 'invalid':
        this.statusState.set('load-failed');
        return;
    }
  }

  private applySubmit(outcome: SubmitOutcome): void {
    switch (outcome.kind) {
      case 'succeeded':
        this.goToDashboard(UPDATE_SUCCESS_TEXT, 'success');
        return;
      case 'not-found':
        this.goToDashboard(NOT_FOUND_TEXT, 'warning');
        return;
      case 'interrupted':
        this.statusState.set('ready');
        return;
      default:
        this.failureMessageState.set(businessEditFailureMessage(outcome));
        this.statusState.set('submit-failed');
    }
  }

  private goToDashboard(message?: string, type?: FeedbackType): void {
    void this.router
      .navigateByUrl(toRouterLink(AppPaths.dashboard), { replaceUrl: true })
      .catch(() => undefined);
    if (message !== undefined && type !== undefined) {
      this.snackbar.open(message, type, SNACKBAR_CLOSE_LABEL);
    }
  }
}

/** 2xx com `success: false` no envelope conta como falha; qualquer outro corpo é sucesso. */
function isRejected(response: unknown): boolean {
  return parseApiResponseBody(response)?.['success'] === false;
}
