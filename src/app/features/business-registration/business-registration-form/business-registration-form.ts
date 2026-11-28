import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';
import { BACK_LABEL } from '../../business-form/business-form-content';
import { BusinessFormFields } from '../../business-form/business-form-fields/business-form-fields';
import { createBusinessForm } from '../../business-form/business-form.factory';
import {
  DISCARD_CHANGES_DIALOG_TITLE_ID,
  DiscardChangesDialog,
  DiscardChangesDialogData,
} from '../../business-form/discard-changes-dialog/discard-changes-dialog';
import { BusinessFormInput } from '../../business-form/models/business-form-input';
import { toBusinessFormInput } from '../../business-form/services/business-form-input.mapper';
import {
  DISCARD_DIALOG_TITLE,
  SUBMIT_LABEL,
  SUBMITTING_LABEL,
} from '../business-registration-content';

@Component({
  selector: 'app-business-registration-form',
  imports: [ReactiveFormsModule, MatButton, MatIcon, MatProgressSpinner, BusinessFormFields],
  templateUrl: './business-registration-form.html',
  styleUrl: './business-registration-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessRegistrationForm {
  private readonly dialog = inject(MatDialog);
  private readonly fields = viewChild.required(BusinessFormFields);

  readonly submitting = input(false);
  readonly failureMessage = input<string | null>(null);
  readonly submitted = output<BusinessFormInput>();
  readonly back = output<void>();

  protected readonly text = { BACK_LABEL, SUBMIT_LABEL, SUBMITTING_LABEL };

  protected readonly form = createBusinessForm(inject(NonNullableFormBuilder));

  constructor() {
    // Reactive Forms não aceitam binding de `disabled`: o envio em curso é refletido no FormGroup.
    // `enable()` preserva os valores digitados (falha de envio) e nunca aplica erros do serviço.
    effect(() => {
      const submitting = this.submitting();
      untracked(() => (submitting ? this.form.disable() : this.form.enable()));
    });
  }

  protected submit(): void {
    if (this.submitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.fields().focusFirstInvalidField();
      return;
    }
    this.submitted.emit(toBusinessFormInput(this.form.getRawValue()));
  }

  protected async goBack(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    if (!this.hasContent()) {
      this.back.emit();
      return;
    }
    const dialogRef = this.dialog.open<DiscardChangesDialog, DiscardChangesDialogData, boolean>(
      DiscardChangesDialog,
      { data: { title: DISCARD_DIALOG_TITLE }, ariaLabelledBy: DISCARD_CHANGES_DIALOG_TITLE_ID },
    );
    if ((await firstValueFrom(dialogRef.afterClosed())) === true) {
      this.back.emit();
    }
  }

  private hasContent(): boolean {
    return Object.values(this.form.getRawValue()).some((value) => value.trim().length > 0);
  }
}
