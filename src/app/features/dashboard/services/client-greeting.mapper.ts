import { isRecord } from '../../../core/api/api-response-body';
import { ApiResponseDto } from '../../../core/api/api-response.dto';
import { ClientBusinessResponseDataDto } from '../../../core/business/business-response-data.dto';
import { GREETING_FALLBACK, greetingWithName } from '../dashboard-content';

/**
 * Primeiro nome do cliente a partir da resposta de `GET {API_BASE_URL}/{clientId}/business`
 * (research R-02): primeira palavra de `data.client.name` após `trim`, com grafia e caixa
 * preservadas. Qualquer forma inesperada → `null` (a página usa a saudação sem nome).
 * Nome inválido nunca torna a resposta inválida: o estado do negócio é decidido à parte.
 */
export function toClientFirstName(
  response: ApiResponseDto<ClientBusinessResponseDataDto>,
): string | null {
  const body: unknown = response;
  if (!isRecord(body) || body['success'] === false) {
    return null;
  }
  const data = body['data'];
  if (!isRecord(data)) {
    return null;
  }
  const client = data['client'];
  if (!isRecord(client)) {
    return null;
  }
  const name = client['name'];
  if (typeof name !== 'string') {
    return null;
  }
  const firstName = name.trim().split(/\s+/)[0];
  return firstName.length > 0 ? firstName : null;
}

/** "Olá, {primeiro nome}!" ou, sem nome, "Olá!" (FR-001/FR-005). */
export function toGreeting(firstName: string | null): string {
  return firstName === null ? GREETING_FALLBACK : greetingWithName(firstName);
}
