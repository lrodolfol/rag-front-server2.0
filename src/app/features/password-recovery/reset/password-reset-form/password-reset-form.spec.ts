import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthApiService } from '../../../../core/auth/auth-api.service';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordResetField } from '../models/password-reset-failure';
import { PasswordResetStore } from '../state/password-reset.store';
import { PasswordResetForm } from './password-reset-form';

const MISMATCH = 'As senhas não são iguais.';

describe('PasswordResetForm', () => {
  let fixture: ComponentFixture<PasswordResetForm>;
  let element: HTMLElement;
  let responses: Subject<unknown>;
  let resetPassword: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    resetPassword = vi.fn(() => {
      responses = new Subject<unknown>();
      return responses.asObservable();
    });
    await TestBed.configureTestingModule({
      imports: [PasswordResetForm, MatIconTestingModule],
      providers: [
        PasswordResetStore,
        provideRouter([]),
        { provide: AuthApiService, useValue: { resetPassword } },
      ],
    }).compileComponents();
    TestBed.inject(PasswordResetStore).start({
      clientIdentificationHash: 'client',
      keyHash: 'key',
    });
    fixture = TestBed.createComponent(PasswordResetForm);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  function input(field: PasswordResetField): HTMLInputElement {
    return element.querySelector(`input[formcontrolname="${field}"]`) as HTMLInputElement;
  }

  function fieldError(field: PasswordResetField): string | undefined {
    return input(field).closest('mat-form-field')?.querySelector('mat-error')?.textContent?.trim();
  }

  function submitButton(): HTMLButtonElement {
    return element.querySelector('button[type="submit"]') as HTMLButtonElement;
  }

  function toggles(): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('button[type="button"]'));
  }

  function alert(): string | undefined {
    return element.querySelector('[role="alert"]')?.textContent?.trim();
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function type(field: PasswordResetField, value: string): Promise<void> {
    input(field).value = value;
    input(field).dispatchEvent(new Event('input', { bubbles: true }));
    input(field).dispatchEvent(new Event('blur'));
    await settle();
  }

  async function submit(): Promise<void> {
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await settle();
  }

  async function send(password: string, confirmation = password): Promise<void> {
    await type('newPassword', password);
    await type('newPasswordConfirmation', confirmation);
    await submit();
  }

  async function failWith(status: number, body: unknown = null): Promise<void> {
    await send('NovaSenha123');
    responses.error(new HttpErrorResponse({ status, error: body }));
    await settle();
  }

  it('should render two hidden new-password fields with the rules hint', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Redefinir senha');
    for (const field of ['newPassword', 'newPasswordConfirmation'] as const) {
      expect(input(field).type).toBe('password');
      expect(input(field).getAttribute('autocomplete')).toBe('new-password');
      expect(input(field).getAttribute('maxlength')).toBe('64');
    }
    expect(element.querySelector('mat-hint')?.textContent).toContain('Mínimo de 8 caracteres');
    expect(submitButton().textContent?.trim()).toBe('redefinir senha');
  });

  it('should require both fields and focus the first one', async () => {
    await submit();

    expect(fieldError('newPassword')).toBe('Campo obrigatório');
    expect(fieldError('newPasswordConfirmation')).toBe('Campo obrigatório');
    expect(document.activeElement).toBe(input('newPassword'));
    expect(resetPassword).not.toHaveBeenCalled();
  });

  for (const field of ['newPassword', 'newPasswordConfirmation'] as const) {
    it(`should flag different passwords until ${field} is fixed`, async () => {
      await send('NovaSenha123', 'OutraSenha123');

      expect(fieldError('newPasswordConfirmation')).toBe(MISMATCH);
      expect(document.activeElement).toBe(input('newPasswordConfirmation'));
      expect(resetPassword).not.toHaveBeenCalled();

      await type(field, field === 'newPassword' ? 'OutraSenha123' : 'NovaSenha123');
      expect(fieldError('newPasswordConfirmation')).toBeUndefined();
    });
  }

  it('should tell which rule a weak password breaks', async () => {
    await send('abcdefgh');

    expect(fieldError('newPassword')).toBe('A senha deve conter pelo menos um número');
    expect(resetPassword).not.toHaveBeenCalled();
  });

  it('should send once, as typed, and lock everything', async () => {
    await send(' NovaSenha123 ');
    await submit();

    expect(resetPassword).toHaveBeenCalledTimes(1);
    expect(resetPassword.mock.calls[0][1]).toEqual({
      newPassword: ' NovaSenha123 ',
      newPasswordConfirmation: ' NovaSenha123 ',
    });
    expect(input('newPassword').disabled).toBe(true);
    expect(input('newPasswordConfirmation').disabled).toBe(true);
    expect(toggles().every((button) => button.disabled)).toBe(true);
    expect(submitButton().disabled).toBe(true);
    expect(element.querySelector('mat-progress-spinner')?.getAttribute('aria-label')).toBe(
      'Redefinindo senha',
    );
  });

  for (const [label, status, message] of [
    ['unavailability', 503, PASSWORD_RECOVERY_CONTENT.resetUnavailable],
    ['too many attempts', 429, PASSWORD_RECOVERY_CONTENT.rateLimited],
  ] as const) {
    it(`should keep the fields and show the alert on ${label}`, async () => {
      await failWith(status);

      expect(alert()).toBe(message);
      expect(input('newPassword').value).toBe('NovaSenha123');
      expect(input('newPasswordConfirmation').value).toBe('NovaSenha123');
      expect(submitButton().disabled).toBe(false);
    });
  }

  it('should show the service errors on the fields, without the alert', async () => {
    await failWith(400, {
      success: false,
      error: {
        errors: { newPassword: ['Senha comum.'], newPasswordConfirmation: ['Não confere.'] },
      },
    });

    expect(fieldError('newPassword')).toBe('Senha comum.');
    expect(fieldError('newPasswordConfirmation')).toBe('Não confere.');
    expect(alert()).toBeUndefined();
    expect(document.activeElement).toBe(input('newPassword'));
    expect(submitButton().disabled).toBe(false);
  });

  it('should toggle each field visibility on its own', async () => {
    const [passwordToggle, confirmationToggle] = toggles();
    expect(passwordToggle.getAttribute('aria-label')).toBe('Mostrar senha');

    passwordToggle.click();
    await settle();
    expect(input('newPassword').type).toBe('text');
    expect(input('newPasswordConfirmation').type).toBe('password');
    expect(passwordToggle.getAttribute('aria-label')).toBe('Ocultar senha');
    expect(passwordToggle.getAttribute('aria-pressed')).toBe('true');

    confirmationToggle.click();
    await settle();
    expect(input('newPasswordConfirmation').type).toBe('text');
  });
});
