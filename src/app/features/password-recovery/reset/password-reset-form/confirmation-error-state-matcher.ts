import { AbstractControl, FormGroupDirective, NgForm } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';

/** Faz o `mat-error` da confirmação refletir também o erro do grupo (research R-09). */
export class ConfirmationErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: AbstractControl | null, form: FormGroupDirective | NgForm | null): boolean {
    if (control === null || !(control.touched || form?.submitted)) {
      return false;
    }
    return control.invalid || (control.parent?.hasError('passwordsMismatch') ?? false);
  }
}
