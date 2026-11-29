import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validador do `FormGroup`: nova senha e confirmação idênticas, sem `trim` (FR-011). Campos vazios
 * ficam para o `Validators.required`.
 */
export const passwordsMatchValidator: ValidatorFn = (
  group: AbstractControl<unknown>,
): ValidationErrors | null => {
  const password: unknown = group.get('newPassword')?.value;
  const confirmation: unknown = group.get('newPasswordConfirmation')?.value;
  if (!password || !confirmation) {
    return null;
  }
  return password === confirmation ? null : { passwordsMismatch: true };
};
