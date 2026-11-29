import { PasswordResetFailure } from './password-reset-failure';

export type PasswordResetResult =
  { readonly kind: 'succeeded'; readonly message: string } | PasswordResetFailure;
