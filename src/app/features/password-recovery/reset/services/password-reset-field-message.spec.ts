import { toPasswordResetFieldMessage } from './password-reset-field-message';

describe('toPasswordResetFieldMessage', () => {
  it('should return null without errors or for unknown ones', () => {
    expect(toPasswordResetFieldMessage(null)).toBeNull();
    expect(toPasswordResetFieldMessage({ maxlength: true })).toBeNull();
  });

  const cases: readonly [Record<string, unknown>, string][] = [
    [{ server: 'Do serviço', required: true }, 'Do serviço'],
    [{ required: true, passwordsMismatch: true }, 'Campo obrigatório'],
    [{ minLength: true, missingNumber: true }, 'A senha deve ter pelo menos 8 caracteres'],
    [{ missingLetter: true, missingNumber: true }, 'A senha deve conter pelo menos uma letra'],
    [{ missingNumber: true, passwordsMismatch: true }, 'A senha deve conter pelo menos um número'],
    [{ passwordsMismatch: true }, 'As senhas não são iguais.'],
  ];
  for (const [errors, message] of cases) {
    it(`should map ${Object.keys(errors).join(' + ')} to "${message}"`, () => {
      expect(toPasswordResetFieldMessage(errors)).toBe(message);
    });
  }
});
