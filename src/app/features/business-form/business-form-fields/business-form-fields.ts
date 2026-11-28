import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCard } from '@angular/material/card';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { extractDigits, formatPhone } from '../../../core/forms/phone-mask';
import * as content from '../business-form-content';
import { BusinessFormGroup } from '../business-form.factory';
import { BusinessFormField, FIELD_ORDER } from '../models/business-form-field';
import { businessFieldMessage } from '../services/business-field-message';

const PASTE_INPUT_TYPES: ReadonlySet<string> = new Set(['insertFromPaste', 'insertFromDrop']);

/**
 * Os 3 cartões de campos do negócio (Informações básicas, Endereço, Contato), comuns ao cadastro e
 * à edição. O `FormGroup` pertence ao formulário pai; aqui só apresentação, máscara e foco.
 */
@Component({
  selector: 'app-business-form-fields',
  imports: [
    ReactiveFormsModule,
    CdkTextareaAutosize,
    MatCard,
    MatFormField,
    MatLabel,
    MatHint,
    MatError,
    MatInput,
  ],
  templateUrl: './business-form-fields.html',
  styleUrl: './business-form-fields.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BusinessFormFields implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly inputs = viewChildren(MatInput);

  readonly form = input.required<BusinessFormGroup>();

  protected readonly text = content;

  ngOnInit(): void {
    // O pai altera o FormGroup (valores, `touched`, `disable()`): a view OnPush acompanha.
    this.form()
      .events.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.changeDetector.markForCheck());
  }

  /** Foca o primeiro campo inválido na ordem da tela (`FIELD_ORDER`). */
  focusFirstInvalidField(): void {
    const controls = this.form().controls;
    const index = FIELD_ORDER.findIndex((field) => controls[field].invalid);
    if (index >= 0) {
      this.inputs()[index]?.focus();
    }
  }

  protected errorMessage(field: BusinessFormField): string | null {
    return businessFieldMessage(this.form().controls[field].errors);
  }

  protected characterCount(field: BusinessFormField, maxLength: number): string {
    return `${this.form().controls[field].value.length}/${maxLength}`;
  }

  /** Máscara do telefone: digitação para em 11 dígitos; colagem maior é mantida (e inválida). */
  protected formatTelephone(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    const pasted = event instanceof InputEvent && PASTE_INPUT_TYPES.has(event.inputType);
    const digits = extractDigits(target.value);
    const kept = pasted ? digits : digits.slice(0, content.TELEPHONE_MAX_DIGITS);
    const control = this.form().controls.telephone;
    control.setValue(formatPhone(kept), { emitEvent: false });
    control.updateValueAndValidity();
  }
}
