import { FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { passwordsMatchValidator } from './passwords-match.validator';

function validate(newPassword: string, newPasswordConfirmation: string): ValidationErrors | null {
  return passwordsMatchValidator(
    new FormGroup({
      newPassword: new FormControl(newPassword),
      newPasswordConfirmation: new FormControl(newPasswordConfirmation),
    }),
  );
}

describe('passwordsMatchValidator', () => {
  it('should accept identical passwords', () => {
    expect(validate('senha123', 'senha123')).toBeNull();
  });

  it('should flag different passwords, comparing exactly', () => {
    expect(validate('senha123', 'senha124')).toEqual({ passwordsMismatch: true });
    expect(validate('senha123', 'senha123 ')).toEqual({ passwordsMismatch: true });
    expect(validate('Senha123', 'senha123')).toEqual({ passwordsMismatch: true });
  });

  it('should leave empty fields to the required validator', () => {
    expect(validate('', 'senha123')).toBeNull();
    expect(validate('senha123', '')).toBeNull();
  });
});
