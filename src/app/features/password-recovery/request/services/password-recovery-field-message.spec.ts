import { toPasswordRecoveryFieldMessage } from './password-recovery-field-message';

describe('toPasswordRecoveryFieldMessage', () => {
  it('should return null without errors or for unknown ones', () => {
    expect(toPasswordRecoveryFieldMessage(null)).toBeNull();
    expect(toPasswordRecoveryFieldMessage({ maxlength: true })).toBeNull();
  });

  it('should prefer the service message', () => {
    expect(toPasswordRecoveryFieldMessage({ required: true, server: 'Do serviço' })).toBe(
      'Do serviço',
    );
  });

  it('should treat empty and blank values as required', () => {
    expect(toPasswordRecoveryFieldMessage({ required: true })).toBe('Campo obrigatório');
    expect(toPasswordRecoveryFieldMessage({ blank: true })).toBe('Campo obrigatório');
  });

  it('should flag an invalid e-mail', () => {
    expect(toPasswordRecoveryFieldMessage({ email: true })).toBe('Informe um e-mail válido');
  });
});
