export interface PasswordResetRequestDto {
  readonly newPassword: string;
  readonly newPasswordConfirmation: string;
}
