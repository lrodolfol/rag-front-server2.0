/** Falha no envio da edição (data-model.md §8). 401 nunca chega aqui (interceptor). */
export type BusinessEditFailure =
  | { readonly kind: 'generic' }
  | { readonly kind: 'invalid-data' }
  | { readonly kind: 'not-found' };
