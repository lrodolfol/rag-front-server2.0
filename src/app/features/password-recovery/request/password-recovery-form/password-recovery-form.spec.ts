import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthApiService } from '../../../../core/auth/auth-api.service';
import { PASSWORD_RECOVERY_CONTENT } from '../../password-recovery-content';
import { PasswordRecoveryStore } from '../state/password-recovery.store';
import { PasswordRecoveryForm } from './password-recovery-form';

describe('PasswordRecoveryForm', () => {
  let fixture: ComponentFixture<PasswordRecoveryForm>;
  let element: HTMLElement;
  let responses: Subject<unknown>;
  let requestPasswordRecovery: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    responses = new Subject<unknown>();
    requestPasswordRecovery = vi.fn(() => responses.asObservable());
    await TestBed.configureTestingModule({
      imports: [PasswordRecoveryForm, MatIconTestingModule],
      providers: [
        PasswordRecoveryStore,
        provideRouter([]),
        { provide: AuthApiService, useValue: { requestPasswordRecovery } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PasswordRecoveryForm);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  function input(): HTMLInputElement {
    return element.querySelector('input[formcontrolname="email"]') as HTMLInputElement;
  }

  function fieldError(): string | undefined {
    return element.querySelector('mat-error')?.textContent?.trim();
  }

  function submitButton(): HTMLButtonElement {
    return element.querySelector('button[type="submit"]') as HTMLButtonElement;
  }

  function alert(): string | undefined {
    return element.querySelector('[role="alert"]')?.textContent?.trim();
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function type(value: string): Promise<void> {
    input().value = value;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    input().dispatchEvent(new Event('blur'));
    await settle();
  }

  async function submit(): Promise<void> {
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await settle();
  }

  it('should show the heading, the field and the way back to the login', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Recuperar senha');
    expect(element.textContent).toContain('Informe o e-mail cadastrado para receber o link.');
    expect(input().type).toBe('email');
    expect(input().getAttribute('autocomplete')).toBe('email');
    expect(input().getAttribute('maxlength')).toBe('254');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/login');
    expect(submitButton().textContent?.trim()).toBe('enviar link');
  });

  for (const [value, message] of [
    ['', 'Campo obrigatório'],
    ['abc', 'Informe um e-mail válido'],
  ]) {
    it(`should not send "${value}" and should show "${message}"`, async () => {
      await type(value);
      await submit();

      expect(fieldError()).toBe(message);
      expect(requestPasswordRecovery).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(input());
    });
  }

  it('should send once and lock the form while submitting', async () => {
    await type('maria@example.com');
    await submit();
    await submit();

    expect(requestPasswordRecovery).toHaveBeenCalledTimes(1);
    expect(input().disabled).toBe(true);
    expect(submitButton().disabled).toBe(true);
    expect(element.querySelector('mat-progress-spinner')?.getAttribute('aria-label')).toBe(
      'Enviando pedido',
    );
  });

  it('should show the service error on the field', async () => {
    await type('maria@example.com');
    await submit();
    responses.error(
      new HttpErrorResponse({
        status: 400,
        error: { success: false, error: { errors: { email: ['Informe o e-mail.'] } } },
      }),
    );
    await settle();

    expect(fieldError()).toBe('Informe o e-mail.');
    expect(alert()).toBeUndefined();
    expect(input().disabled).toBe(false);
  });

  it('should keep the e-mail and show the alert on failure', async () => {
    await type('maria@example.com');
    await submit();
    responses.error(new HttpErrorResponse({ status: 503 }));
    await settle();

    expect(alert()).toBe(PASSWORD_RECOVERY_CONTENT.requestUnavailable);
    expect(input().value).toBe('maria@example.com');
    expect(submitButton().disabled).toBe(false);
  });
});
