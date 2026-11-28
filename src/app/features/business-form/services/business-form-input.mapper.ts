import { BusinessRequestDto } from '../../../core/business/business-request.dto';
import { extractDigits } from '../../../core/forms/phone-mask';
import { BusinessFormInput } from '../models/business-form-input';
import { BusinessFormValue } from '../models/business-form-value';

/** Formulário → valores normalizados: `trim`, opcionais vazios → `null`, telefone só com dígitos. */
export function toBusinessFormInput(formValue: BusinessFormValue): BusinessFormInput {
  const telephone = extractDigits(formValue.telephone);
  return {
    name: formValue.name.trim(),
    description: emptyToNull(formValue.description.trim()),
    details: formValue.details.trim(),
    address: formValue.address.trim(),
    email: emptyToNull(formValue.email.trim()),
    telephone: emptyToNull(telephone),
  };
}

/** Valores normalizados → corpo do `POST`/`PUT` (`description` → `descricao`, `details` → `detalhes`). */
export function toBusinessRequestDto(input: BusinessFormInput): BusinessRequestDto {
  return {
    name: input.name,
    descricao: input.description,
    email: input.email,
    address: input.address,
    telephone: input.telephone,
    detalhes: input.details,
  };
}

function emptyToNull(value: string): string | null {
  return value.length === 0 ? null : value;
}
