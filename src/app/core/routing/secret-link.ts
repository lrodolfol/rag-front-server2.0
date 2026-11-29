/**
 * Dados de um link enviado por e-mail (confirmação de cadastro e redefinição de senha).
 * São sigilosos: ficam só em memória, nunca em storage, log ou mensagem.
 */
export interface SecretLink {
  readonly clientIdentificationHash: string;
  readonly keyHash: string;
}
