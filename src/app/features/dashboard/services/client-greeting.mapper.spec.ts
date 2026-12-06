import { ApiResponseDto } from '../../../core/api/api-response.dto';
import { ClientBusinessResponseDataDto } from '../../../core/business/business-response-data.dto';
import { GREETING_FALLBACK } from '../dashboard-content';
import { toClientFirstName, toGreeting } from './client-greeting.mapper';

/** Monta o corpo como `unknown`: o mapper precisa aguentar qualquer forma vinda da rede. */
function asResponse(body: unknown): ApiResponseDto<ClientBusinessResponseDataDto> {
  return body as ApiResponseDto<ClientBusinessResponseDataDto>;
}

function envelope(client: unknown, overrides: Record<string, unknown> = {}): unknown {
  return {
    statusCode: 200,
    success: true,
    message: 'Negócio encontrado com sucesso.',
    data: { client, business: null },
    error: null,
    ...overrides,
  };
}

function withName(name: unknown): unknown {
  return envelope({ id: 42, name });
}

describe('toClientFirstName', () => {
  const valid: readonly [string, string, string][] = [
    ['a full name', 'Maria Silva', 'Maria'],
    ['extra spaces around and between words', '  Ana   Paula Souza ', 'Ana'],
    ['a single name', 'João', 'João'],
    ['accents and apostrophes, keeping case', "Ângela D'Ávila", 'Ângela'],
    ['a 150-character single word', 'A'.repeat(150), 'A'.repeat(150)],
    ['a tab between words', 'Carla\tMendes', 'Carla'],
    ['a line break between words', 'Pedro\nAlves', 'Pedro'],
  ];
  for (const [label, name, expected] of valid) {
    it(`should return the first word for ${label}`, () => {
      expect(toClientFirstName(asResponse(withName(name)))).toBe(expected);
    });
  }

  const invalidNames: readonly [string, unknown][] = [
    ['an empty name', ''],
    ['a blank name', '   '],
    ['a null name', null],
    ['a numeric name', 123],
  ];
  for (const [label, name] of invalidNames) {
    it(`should return null for ${label}`, () => {
      expect(toClientFirstName(asResponse(withName(name)))).toBeNull();
    });
  }

  const invalidBodies: readonly [string, unknown][] = [
    ['a client without name', envelope({ id: 42 })],
    ['a missing client', { ...(envelope(null) as object), data: { business: null } }],
    ['client null', envelope(null)],
    ['a non-object client', envelope('Maria Silva')],
    ['a non-object data', { ...(withName('Maria Silva') as object), data: 'x' }],
    ['success false', envelope({ id: 42, name: 'Maria Silva' }, { success: false })],
    ['a non-object body', 'Maria Silva'],
    ['a null body', null],
  ];
  for (const [label, body] of invalidBodies) {
    it(`should return null for ${label}`, () => {
      expect(toClientFirstName(asResponse(body))).toBeNull();
    });
  }
});

describe('toGreeting', () => {
  it('should greet with the first name', () => {
    expect(toGreeting('Maria')).toBe('Olá, Maria!');
  });

  it('should use the fallback without a name', () => {
    expect(toGreeting(null)).toBe(GREETING_FALLBACK);
    expect(GREETING_FALLBACK).toBe('Olá!');
  });
});
