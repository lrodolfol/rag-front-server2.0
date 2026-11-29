/**
 * Dados do link de confirmação. Ambos obrigatórios e no formato `^[A-Za-z0-9_-]+$`.
 * Sigilosos (FR-013): nunca exibidos, registrados em log ou armazenados.
 */
export interface ConfirmationLink {
  readonly clientIdentificationHash: string;
  readonly keyHash: string;
}
