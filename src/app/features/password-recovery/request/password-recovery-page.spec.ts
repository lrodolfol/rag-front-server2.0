import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthApiService } from '../../../core/auth/auth-api.service';
import { PASSWORD_RECOVERY_CONTENT } from '../password-recovery-content';
import { PasswordRecoveryPage } from './password-recovery-page';

describe('PasswordRecoveryPage', () => {
  let fixture: ComponentFixture<PasswordRecoveryPage>;
  let element: HTMLElement;
  let responses: Subject<unknown>;

  beforeEach(async () => {
    responses = new Subject<unknown>();
    await TestBed.configureTestingModule({
      imports: [PasswordRecoveryPage, MatIconTestingModule],
      providers: [
        provideRouter([]),
        {
          provide: AuthApiService,
          useValue: { requestPasswordRecovery: () => responses.asObservable() },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PasswordRecoveryPage);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  function input(): HTMLInputElement | null {
    return element.querySelector('input[formcontrolname="email"]');
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function sendAndAnswer(body: unknown): Promise<void> {
    const field = input() as HTMLInputElement;
    field.value = 'maria@example.com';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await settle();
    responses.next(body);
    await settle();
  }

  it('should show the form', () => {
    expect(element.querySelector('app-password-recovery-form')).not.toBeNull();
    expect(element.querySelector('app-site-header')).not.toBeNull();
  });

  it('should replace the form with the service message', async () => {
    await sendAndAnswer({ success: true, message: 'Mensagem do serviço.' });

    const status = element.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Mensagem do serviço.');
    expect(status?.querySelector('a')?.getAttribute('href')).toBe('/login');
    expect(element.querySelector('app-password-recovery-form')).toBeNull();
  });

  it('should show the default text without a message', async () => {
    await sendAndAnswer({ success: true });

    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      PASSWORD_RECOVERY_CONTENT.requestAccepted,
    );
  });

  it('should reopen an empty form to try again', async () => {
    await sendAndAnswer({ success: true });

    element.querySelector<HTMLButtonElement>('[role="status"] button')?.click();
    await settle();

    expect(input()?.value).toBe('');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });
});
