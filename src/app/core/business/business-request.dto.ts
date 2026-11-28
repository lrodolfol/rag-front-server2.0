/**
 * Corpo de `POST` e `PUT {API_BASE_URL}/{clientId}/business` (cadastro — feature 007 — e edição —
 * feature 010). Todas as chaves são sempre enviadas.
 */
export interface BusinessRequestDto {
  readonly name: string;
  /** Chave em português, exatamente como no payload do backend (feature 008). */
  readonly descricao: string | null;
  readonly email: string | null;
  readonly address: string;
  readonly telephone: string | null;
  /** Chave em português, exatamente como no payload do backend (research R-02 da feature 007). */
  readonly detalhes: string;
}
