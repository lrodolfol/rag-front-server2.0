import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  OnInit,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { map } from 'rxjs';
import { BACK_LABEL } from '../../business-form/business-form-content';
import { BusinessFormFields } from '../../business-form/business-form-fields/business-form-fields';
import { createBusinessForm } from '../../business-form/business-form.factory';
import {
  DISCARD_CHANGES_DIALOG_TITLE_ID,
  DiscardChangesDialog,
  DiscardChangesDialogData,
} from '../../business-form/discard-changes-dialog/discard-changes-dialog';
import { BusinessFormInput } from '../../business-form/models/business-form-input';
import { BusinessFormValue } from '../../business-form/models/business-form-value';
import { hasBusinessChanges } from '../../business-form/services/business-form-changes';
import { toBusinessFormInput } from '../../business-form/services/business-form-input.mapper';
import { DISCARD_DIALOG_TITLE, SUBMIT_LABEL, SUBMITTING_LABEL } from '../business-edit-content';

/**
 * Formulário de edição (contracts/business-edit-ui.md §3): abre com os valores carregados, só
 * permite salvar quando há alteração e pergunta antes de descartar alterações no "← Voltar".
 */
@Component({
  selector: 'app-business-edit-form',
  imports: [ReactiveFormsModule, MatButton, MatIcon, MatProgressSpinner, BusinessFormFields],
  templateUrl: './business-edit-form.html',
  styleUrl: './business-edit-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessEditForm implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fields = viewChild.required(BusinessFormFields);

  readonly initialValue = input.required<BusinessFormValue>();
  readonly submitting = input(false);
  readonly failureMessage = input<string | null>(null);
  readonly submitted = output<BusinessFormInput>();
  readonly back = output<void>();

  protected readonly text = { BACK_LABEL, SUBMIT_LABEL, SUBMITTING_LABEL };

  protected readonly form = createBusinessForm(inject(NonNullableFormBuilder));

  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  protected readonly hasChanges = computed(() =>
    hasBusinessChanges(this.formValue(), this.initialValue()),
  );

  constructor() {
    // Reactive Forms não aceitam binding de `disabled`: o envio em curso é refletido no FormGroup.
    // `enable()` preserva os valores digitados (falha de envio) e nunca aplica erros do serviço.
    effect(() => {
      const submitting = this.submitting();
      untracked(() => (submitting ? this.form.disable() : this.form.enable()));
    });
  }

  ngOnInit(): void {
    // Pré-preenchimento sem marcar `touched`: valor carregado que já viola a regra só mostra o erro
    // depois de interação ou tentativa de envio.
    this.form.setValue({ ...this.initialValue() });
  }

  protected submit(): void {
    if (!this.hasChanges() || this.submitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.fields().focusFirstInvalidField();
      return;
    }
    this.submitted.emit(toBusinessFormInput(this.form.getRawValue()));
  }

  protected goBack(): void {
    if (this.submitting()) {
      return;
    }
    if (!this.hasChanges()) {
      this.back.emit();
      return;
    }
    this.dialog
      .open<DiscardChangesDialog, DiscardChangesDialogData, boolean>(DiscardChangesDialog, {
        data: { title: DISCARD_DIALOG_TITLE },
        ariaLabelledBy: DISCARD_CHANGES_DIALOG_TITLE_ID,
      })
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((discard) => {
        if (discard === true) {
          this.back.emit();
        }
      });
  }
}
