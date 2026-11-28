import { NonNullableFormBuilder, ValidatorFn, Validators } from '@angular/forms';
import { brazilianPhoneValidator } from '../../core/forms/brazilian-phone.validator';
import { notBlankValidator } from '../../core/forms/not-blank.validator';
import { trimmedEmailValidator } from '../../core/forms/trimmed-email.validator';
import { trimmedMinLength } from '../../core/forms/trimmed-min-length.validator';
import {
  ADDRESS_MAX_LENGTH,
  ADDRESS_MIN_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  DETAILS_MAX_LENGTH,
  DETAILS_MIN_LENGTH,
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
} from './business-form-content';

/** `FormGroup` do negócio, comum ao cadastro e à edição (data-model.md §4 da feature 010). */
export function createBusinessForm(formBuilder: NonNullableFormBuilder) {
  return formBuilder.group({
    name: ['', requiredText(NAME_MIN_LENGTH, NAME_MAX_LENGTH)],
    description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
    details: ['', requiredText(DETAILS_MIN_LENGTH, DETAILS_MAX_LENGTH)],
    address: ['', requiredText(ADDRESS_MIN_LENGTH, ADDRESS_MAX_LENGTH)],
    email: ['', [trimmedEmailValidator, Validators.maxLength(EMAIL_MAX_LENGTH)]],
    telephone: ['', [brazilianPhoneValidator]],
  });
}

export type BusinessFormGroup = ReturnType<typeof createBusinessForm>;

/** Texto obrigatório: não vazio, não só espaços, entre `minLength` (com trim) e `maxLength`. */
function requiredText(minLength: number, maxLength: number): ValidatorFn[] {
  return [
    Validators.required,
    notBlankValidator,
    trimmedMinLength(minLength),
    Validators.maxLength(maxLength),
  ];
}
