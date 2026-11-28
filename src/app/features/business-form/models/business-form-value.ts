import { BusinessFormField } from './business-form-field';

/** Valor cru da tela (com espaços e máscara) — data-model.md §2 (feature 010). */
export type BusinessFormValue = Readonly<Record<BusinessFormField, string>>;
