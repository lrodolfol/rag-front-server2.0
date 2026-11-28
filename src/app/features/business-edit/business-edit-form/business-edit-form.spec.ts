import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatIconTestingModule } from '@angular/material/icon/testing';
import { firstValueFrom } from 'rxjs';
import { BusinessFormField } from '../../business-form/models/business-form-field';
import { BusinessFormInput } from '../../business-form/models/business-form-input';
import { BusinessFormValue } from '../../business-form/models/business-form-value';
import { BusinessEditForm } from './business-edit-form';

const INITIAL_VALUE: BusinessFormValue = {
  name: 'pet_amigo',
  description: '',
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
  address: 'avenida das acacias - 310',
  email: 'atendimento@petamigo.com.br',
  telephone: '(35) 99567-8901',
};

@Component({
  imports: [BusinessEditForm],
  template: `
    <app-business-edit-form
      [initialValue]="initialValue()"
      [submitting]="submitting()"
      [failureMessage]="failureMessage()"
      (submitted)="submitted.push($event)"
      (back)="backCount = backCount + 1"
    />
  `,
})
class TestHost {
  readonly initialValue = signal<BusinessFormValue>(INITIAL_VALUE);
  readonly submitting = signal(false);
  readonly failureMessage = signal<string | null>(null);
  readonly submitted: BusinessFormInput[] = [];
  backCount = 0;
}

describe('BusinessEditForm', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let element: HTMLElement;
  let rootLoader: HarnessLoader;

  async function create(initialValue: BusinessFormValue = INITIAL_VALUE): Promise<void> {
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    host.initialValue.set(initialValue);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost, MatIconTestingModule],
    }).compileComponents();
    await create();
  });

  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    document.querySelector('.cdk-overlay-container')?.replaceChildren();
  });

  function control(field: BusinessFormField): HTMLInputElement | HTMLTextAreaElement {
    return element.querySelector(`[formcontrolname="${field}"]`) as HTMLInputElement;
  }

  function fieldError(field: BusinessFormField): string | undefined {
    return control(field).closest('mat-form-field')?.querySelector('mat-error')?.textContent?.trim();
  }

  function button(text: string): HTMLButtonElement | undefined {
    return Array.from(element.querySelectorAll<HTMLButtonElement>('button')).find((candidate) =>
      candidate.textContent?.includes(text),
    );
  }

  function saveButton(): HTMLButtonElement | undefined {
    return button('Salvar alterações');
  }

  async function type(field: BusinessFormField, value: string): Promise<void> {
    control(field).value = value;
    control(field).dispatchEvent(new InputEvent('input', { inputType: 'insertText' }));
    control(field).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function submit(): Promise<void> {
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  function dialogButton(text: string): HTMLButtonElement | undefined {
    const overlay = document.querySelector('.cdk-overlay-container') as HTMLElement;
    return Array.from(overlay.querySelectorAll<HTMLButtonElement>('button')).find(
      (candidate) => candidate.textContent?.trim() === text,
    );
  }

  async function closeDialog(action: () => void): Promise<void> {
    const [dialogRef] = TestBed.inject(MatDialog).openDialogs;
    const closed = firstValueFrom(dialogRef.afterClosed());
    action();
    await closed;
    await fixture.whenStable();
  }

  async function clickBack(): Promise<void> {
    button('Voltar')?.click();
    await fixture.whenStable();
  }

  describe('caminho feliz (US1)', () => {
    it('should open with the loaded values and no visible error', () => {
      expect(control('name').value).toBe('pet_amigo');
      expect(control('description').value).toBe('');
      expect(control('details').value).toBe(INITIAL_VALUE.details);
      expect(control('address').value).toBe('avenida das acacias - 310');
      expect(control('email').value).toBe('atendimento@petamigo.com.br');
      expect(control('telephone').value).toBe('(35) 99567-8901');
      expect(element.querySelectorAll('mat-error').length).toBe(0);
    });

    it('should keep "Salvar alterações" disabled and not emit without changes', async () => {
      expect(saveButton()?.type).toBe('submit');
      expect(saveButton()?.disabled).toBe(true);
      await submit();
      expect(host.submitted).toEqual([]);
    });

    it('should keep it disabled when only spaces were added at the ends', async () => {
      await type('name', '  pet_amigo  ');
      expect(saveButton()?.disabled).toBe(true);
    });

    it('should emit the normalized input once after a valid change', async () => {
      await type('name', '  Pet Amigo ');
      expect(saveButton()?.disabled).toBe(false);
      saveButton()?.click();
      await fixture.whenStable();
      expect(host.submitted).toEqual([
        {
          name: 'Pet Amigo',
          description: null,
          details: INITIAL_VALUE.details,
          address: 'avenida das acacias - 310',
          email: 'atendimento@petamigo.com.br',
          telephone: '35995678901',
        },
      ]);
    });

    it('should lock the form and show the spinner while submitting, keeping the values', async () => {
      await type('name', 'Pet Amigo');
      host.submitting.set(true);
      await fixture.whenStable();
      for (const field of ['name', 'details', 'telephone'] as const) {
        expect(control(field).disabled).toBe(true);
      }
      expect(saveButton()?.disabled).toBe(true);
      expect(button('Voltar')?.disabled).toBe(true);
      expect(element.querySelector('mat-progress-spinner')?.getAttribute('aria-label')).toBe(
        'Salvando alterações',
      );
      await submit();
      await submit();
      expect(host.submitted).toEqual([]);

      host.submitting.set(false);
      await fixture.whenStable();
      expect(control('name').disabled).toBe(false);
      expect(control('name').value).toBe('Pet Amigo');
    });
  });

  describe('validação (US2)', () => {
    it('should flag invalid fields, not emit and focus the first invalid one', async () => {
      await type('name', '');
      await type('email', 'maria@');
      await type('telephone', '1199');
      expect(fieldError('name')).toBe('Campo obrigatório.');
      expect(fieldError('email')).toBe('Informe um e-mail válido.');
      expect(fieldError('telephone')).toBe('Informe um telefone válido com DDD.');

      control('telephone').focus();
      await submit();
      expect(host.submitted).toEqual([]);
      expect(document.activeElement).toBe(control('name'));
    });

    it('should explain the maximum length', async () => {
      await type('description', 'a'.repeat(151));
      expect(fieldError('description')).toBe('Use no máximo 150 caracteres.');
    });

    it('should open a loaded value that already breaks a rule without an error, then flag it', async () => {
      await create({ ...INITIAL_VALUE, details: 'curto demais' });
      expect(fieldError('details')).toBeUndefined();

      await type('name', 'Pet Amigo');
      await submit();
      expect(fieldError('details')).toBe('Informe pelo menos 20 caracteres.');
      expect(document.activeElement).toBe(control('details'));
      expect(host.submitted).toEqual([]);
    });
  });

  describe('descarte (US3)', () => {
    it('should emit back without a dialog when nothing changed', async () => {
      await clickBack();
      expect(await rootLoader.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
      expect(host.backCount).toBe(1);
    });

    it('should emit back without a dialog when a change was undone', async () => {
      await type('address', 'Rua B, 20');
      await type('address', 'avenida das acacias - 310');
      await clickBack();
      expect(await rootLoader.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
      expect(host.backCount).toBe(1);
    });

    it('should ask before discarding changes, focusing "Continuar editando"', async () => {
      await type('name', 'Pet Amigo');
      await clickBack();
      const dialog = await rootLoader.getHarness(MatDialogHarness);
      expect(await dialog.getTitleText()).toBe('Descartar as alterações?');
      expect(dialogButton('Continuar editando')?.hasAttribute('cdkfocusinitial')).toBe(true);
      expect(host.backCount).toBe(0);
    });

    it('should emit back on "Descartar"', async () => {
      await type('name', 'Pet Amigo');
      await clickBack();
      await closeDialog(() => dialogButton('Descartar')?.click());
      expect(host.backCount).toBe(1);
    });

    it('should stay with the changes on "Continuar editando" or Esc', async () => {
      await type('name', 'Pet Amigo');
      await clickBack();
      await closeDialog(() => dialogButton('Continuar editando')?.click());

      await clickBack();
      const dialog = await rootLoader.getHarness(MatDialogHarness);
      await closeDialog(() => void dialog.close());

      expect(host.backCount).toBe(0);
      expect(control('name').value).toBe('Pet Amigo');
    });
  });

  describe('falha no envio (US5)', () => {
    it('should show the failure alert and keep the changes after re-enabling', async () => {
      await type('name', 'Pet Amigo');
      host.submitting.set(true);
      await fixture.whenStable();
      host.submitting.set(false);
      host.failureMessage.set('Verifique os dados informados e tente novamente.');
      await fixture.whenStable();

      expect(element.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
        'Verifique os dados informados e tente novamente.',
      );
      expect(control('name').value).toBe('Pet Amigo');
      expect(saveButton()?.disabled).toBe(false);
      expect(element.querySelectorAll('mat-error').length).toBe(0);
    });
  });
});
