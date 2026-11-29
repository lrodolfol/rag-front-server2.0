import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { provideRouter, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthApiService } from '../../../core/auth/auth-api.service';
import { PASSWORD_RECOVERY_CONTENT } from '../password-recovery-content';
import { PasswordResetPage } from './password-reset-page';
import { PasswordResetLinkHolder } from './services/password-reset-link.holder';

describe('PasswordResetPage', () => {
  let fixture: ComponentFixture<PasswordResetPage>;
  let element: HTMLElement;
  let responses: Subject<unknown>;
  let resetPassword: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    responses = new Subject<unknown>();
    resetPassword = vi.fn(() => responses.asObservable());
    await TestBed.configureTestingModule({
      imports: [PasswordResetPage, MatIconTestingModule],
      providers: [provideRouter([]), { provide: AuthApiService, useValue: { resetPassword } }],
    }).compileComponents();
  });

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function open(hasLink: boolean): Promise<void> {
    if (hasLink) {
      TestBed.inject(PasswordResetLinkHolder).set({
        clientIdentificationHash: 'client',
        keyHash: 'key',
      });
    }
    fixture = TestBed.createComponent(PasswordResetPage);
    element = fixture.nativeElement as HTMLElement;
    await settle();
  }

  async function sendValidForm(): Promise<void> {
    for (const field of element.querySelectorAll<HTMLInputElement>('input')) {
      field.value = 'NovaSenha123';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await settle();
  }

  it('should show the form and consume the held link', async () => {
    await open(true);

    expect(element.querySelector('app-password-reset-form')).not.toBeNull();
    expect(TestBed.inject(PasswordResetLinkHolder).take()).toBeNull();
  });

  it('should replace the form with the success state and offer the login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await open(true);
    await sendValidForm();
    responses.next({ success: true, message: 'Senha alterada.' });
    await settle();

    const status = element.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Senha redefinida');
    expect(status?.textContent).toContain('Senha alterada.');
    expect(status?.textContent).toContain(PASSWORD_RECOVERY_CONTENT.redirectNotice);
    expect(element.querySelector('app-password-reset-form')).toBeNull();

    status?.querySelector('button')?.click();
    expect(navigate).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });

  it('should explain a missing link without the form or any request', async () => {
    await open(false);

    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Link inválido');
    expect(alert?.textContent).toContain(PASSWORD_RECOVERY_CONTENT.missingLink);
    expect(alert?.querySelector('a')?.getAttribute('href')).toBe('/forgot-password');
    expect(element.querySelector('app-password-reset-form')).toBeNull();
    expect(resetPassword).not.toHaveBeenCalled();
  });
});
