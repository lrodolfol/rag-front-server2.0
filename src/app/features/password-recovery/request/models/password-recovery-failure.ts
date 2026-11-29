/** `message` é o aviso do formulário; `emailError` é exibido junto ao campo. */
export interface PasswordRecoveryFailure {
  readonly message: string | null;
  readonly emailError: string | null;
}
