import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { notBlankValidator } from '../../../../core/forms/not-blank.validator';
import { trimmedEmailValidator } from '../../../../core/forms/trimmed-email.validator';
import { AppPaths, toRouterLink } from '../../../../core/routing/app-paths';
import { EMAIL_MAX_LENGTH, PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordRecoveryStatus } from '../models/password-recovery-status';
import { toPasswordRecoveryFieldMessage } from '../services/password-recovery-field-message';
import { PasswordRecoveryStore } from '../state/password-recovery.store';

@Component({
  selector: 'app-password-recovery-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatButton,
    MatIcon,
    MatProgressSpinner,
  ],
  templateUrl: './password-recovery-form.html',
  styleUrl: './password-recovery-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordRecoveryForm {
  protected readonly store = inject(PasswordRecoveryStore);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly emailInput = viewChild.required(MatInput);

  protected readonly form = this.formBuilder.group({
    email: [
      '',
      [
        Validators.required,
        notBlankValidator,
        trimmedEmailValidator,
        Validators.maxLength(EMAIL_MAX_LENGTH),
      ],
    ],
  });

  protected readonly content = PASSWORD_RECOVERY_CONTENT;
  protected readonly emailMaxLength = EMAIL_MAX_LENGTH;
  protected readonly loginLink = toRouterLink(AppPaths.login);

  constructor() {
    // Reactive Forms não aceitam binding de `disabled`: o estado do store é refletido no FormGroup.
    effect(() => {
      const status = this.store.status();
      untracked(() => this.applyStatus(status));
    });
  }

  protected errorMessage(): string | null {
    return toPasswordRecoveryFieldMessage(this.form.controls.email.errors);
  }

  protected submit(): void {
    if (this.store.isSubmitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.emailInput().focus();
      return;
    }
    // Lido antes do `disable()` disparado pelo novo status.
    this.store.submit(this.form.getRawValue().email);
  }

  private applyStatus(status: PasswordRecoveryStatus): void {
    switch (status) {
      case 'submitting':
        this.form.disable();
        return;
      case 'failed':
        this.form.enable();
        this.applyServerError();
        return;
    }
  }

  /** Aplicado só depois do `enable()`, que recalcula os validadores e apagaria este erro. */
  private applyServerError(): void {
    const message = this.store.failure()?.emailError;
    if (!message) {
      return;
    }
    this.form.controls.email.setErrors({ server: message });
    this.form.controls.email.markAsTouched();
    this.emailInput().focus();
  }
}
