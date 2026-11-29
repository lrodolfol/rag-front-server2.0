export type EmailConfirmationStatusDto = 'confirmed' | 'alreadyConfirmed';

export interface EmailConfirmationResponseDataDto {
  readonly status: EmailConfirmationStatusDto | string;
}
