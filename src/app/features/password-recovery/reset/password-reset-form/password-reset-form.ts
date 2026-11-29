import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { PASSWORD_HINT_TEXT, PASSWORD_MAX_LENGTH } from '../../../../core/forms/password-rules';
import { passwordStrengthValidator } from '../../../../core/forms/password-strength.validator';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordResetField } from '../models/password-reset-failure';
import { PasswordResetStatus } from '../models/password-reset-status';
import { toPasswordResetFieldMessage } from '../services/password-reset-field-message';
import { PasswordResetStore } from '../state/password-reset.store';
import { passwordsMatchValidator } from '../validators/passwords-match.validator';
import { ConfirmationErrorStateMatcher } from './confirmation-error-state-matcher';

/** Ordem dos campos na tela (e dos `MatInput` no template): define qual recebe o foco. */
const FIELD_ORDER: readonly PasswordResetField[] = ['newPassword', 'newPasswordConfirmation'];

@Component({
  selector: 'app-password-reset-form',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatHint,
    MatError,
    MatSuffix,
    MatInput,
    MatIconButton,
    MatButton,
    MatIcon,
    MatProgressSpinner,
  ],
  templateUrl: './password-reset-form.html',
  styleUrl: './password-reset-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordResetForm {
  protected readonly store = inject(PasswordResetStore);
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly inputs = viewChildren(MatInput);

  protected readonly form = this.formBuilder.group(
    {
      newPassword: [
        '',
        [Validators.required, passwordStrengthValidator, Validators.maxLength(PASSWORD_MAX_LENGTH)],
      ],
      newPasswordConfirmation: [
        '',
        [Validators.required, Validators.maxLength(PASSWORD_MAX_LENGTH)],
      ],
    },
    { validators: passwordsMatchValidator },
  );

  protected readonly confirmationMatcher = new ConfirmationErrorStateMatcher();

  protected readonly passwordVisible = signal(false);
  protected readonly confirmationVisible = signal(false);

  /** Recusas de campo aparecem nos próprios campos; o aviso é para as demais falhas. */
  protected readonly alertMessage = computed(() => {
    const failure = this.store.failure();
    return failure === null || failure.kind === 'invalid-fields' ? null : failure.message;
  });

  protected readonly content = PASSWORD_RECOVERY_CONTENT;
  protected readonly passwordHintText = PASSWORD_HINT_TEXT;
  protected readonly passwordMaxLength = PASSWORD_MAX_LENGTH;

  constructor() {
    // Reactive Forms não aceitam binding de `disabled`: o estado do store é refletido no FormGroup.
    effect(() => {
      const status = this.store.status();
      untracked(() => this.applyStatus(status));
    });
  }

  protected newPasswordError(): string | null {
    return toPasswordResetFieldMessage(this.form.controls.newPassword.errors);
  }

  protected confirmationError(): string | null {
    return toPasswordResetFieldMessage({
      ...this.form.errors,
      ...this.form.controls.newPasswordConfirmation.errors,
    });
  }

  protected togglePasswordVisibility(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  protected toggleConfirmationVisibility(): void {
    this.confirmationVisible.update((visible) => !visible);
  }

  protected submit(): void {
    if (this.store.isSubmitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidField();
      return;
    }
    // Lido antes do `disable()` disparado pelo novo status. Os campos nunca são limpos (FR-015).
    this.store.submit(this.form.getRawValue());
  }

  private applyStatus(status: PasswordResetStatus): void {
    switch (status) {
      case 'submitting':
        this.form.disable();
        return;
      case 'failed':
        this.form.enable();
        this.applyServerErrors();
        return;
    }
  }

  /** Aplicado só depois do `enable()`, que recalcula os validadores e apagaria estes erros. */
  private applyServerErrors(): void {
    const failure = this.store.failure();
    if (failure?.kind !== 'invalid-fields') {
      return;
    }
    for (const field of FIELD_ORDER) {
      const message = failure.fieldErrors[field];
      if (message !== undefined) {
        this.form.controls[field].setErrors({ server: message });
        this.form.controls[field].markAsTouched();
      }
    }
    this.focusFirstInvalidField();
  }

  /** Sem campo inválido, o erro é do grupo (senhas diferentes): foco na confirmação. */
  private focusFirstInvalidField(): void {
    const index = FIELD_ORDER.findIndex((field) => this.form.controls[field].invalid);
    this.inputs()[index >= 0 ? index : FIELD_ORDER.length - 1]?.focus();
  }
}
