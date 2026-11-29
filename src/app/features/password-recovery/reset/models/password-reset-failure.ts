export type PasswordResetField = 'newPassword' | 'newPasswordConfirmation';

export type PasswordResetFailure =
  | { readonly kind: 'link-rejected'; readonly message: string }
  | {
      readonly kind: 'invalid-fields';
      readonly message: string;
      readonly fieldErrors: Readonly<Partial<Record<PasswordResetField, string>>>;
    }
  | { readonly kind: 'rate-limited' | 'unavailable'; readonly message: string };
