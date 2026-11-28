import { BusinessFormValue } from '../../business-form/models/business-form-value';

/** Resultado da carga do negócio para o pré-preenchimento (data-model.md §5). */
export type BusinessEditLoadResult =
  | { readonly kind: 'found'; readonly value: BusinessFormValue }
  | { readonly kind: 'not-found' }
  | { readonly kind: 'invalid' };
