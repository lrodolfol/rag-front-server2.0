import { ValidationErrors } from '@angular/forms';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';

/** Chaves de erro em ordem de prioridade; o erro `server` (texto do serviço) vem antes de todas. */
const MESSAGE_BY_ERROR_KEY: readonly (readonly [string, string])[] = [
  ['required', PASSWORD_RECOVERY_CONTENT.requiredField],
  ['blank', PASSWORD_RECOVERY_CONTENT.requiredField],
  ['email', PASSWORD_RECOVERY_CONTENT.invalidEmail],
];

export function toPasswordRecoveryFieldMessage(errors: ValidationErrors | null): string | null {
  if (errors === null) {
    return null;
  }
  const serverMessage: unknown = errors['server'];
  if (typeof serverMessage === 'string') {
    return serverMessage;
  }
  return MESSAGE_BY_ERROR_KEY.find(([key]) => key in errors)?.[1] ?? null;
}
