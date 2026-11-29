export type EmailConfirmationResult =
  | { readonly kind: 'confirmed'; readonly message: string }
  | { readonly kind: 'already-confirmed'; readonly message: string }
  | { readonly kind: 'invalid-link'; readonly message: string }
  | { readonly kind: 'unavailable'; readonly message: string };
