import { FIELD_ORDER } from '../models/business-form-field';
import { BusinessFormValue } from '../models/business-form-value';
import { toBusinessFormInput } from './business-form-input.mapper';

/**
 * Há alteração quando algum campo difere depois de normalizado como no envio (data-model.md §6):
 * espaços nas pontas e a máscara do telefone não contam; apagar um opcional conta.
 */
export function hasBusinessChanges(current: BusinessFormValue, initial: BusinessFormValue): boolean {
  const currentInput = toBusinessFormInput(current);
  const initialInput = toBusinessFormInput(initial);
  return FIELD_ORDER.some((field) => currentInput[field] !== initialInput[field]);
}
