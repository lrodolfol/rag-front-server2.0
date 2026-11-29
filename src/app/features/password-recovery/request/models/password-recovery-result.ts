import { PasswordRecoveryFailure } from './password-recovery-failure';

export type PasswordRecoveryResult =
  | { readonly kind: 'sent'; readonly message: string }
  | { readonly kind: 'failed'; readonly failure: PasswordRecoveryFailure };
