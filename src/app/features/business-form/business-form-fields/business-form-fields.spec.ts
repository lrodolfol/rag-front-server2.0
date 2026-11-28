import { Component, inject, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NonNullableFormBuilder } from '@angular/forms';
import { createBusinessForm } from '../business-form.factory';
import { BusinessFormField } from '../models/business-form-field';
import { BusinessFormFields } from './business-form-fields';

@Component({
  imports: [BusinessFormFields],
  template: `<app-business-form-fields [form]="form" />`,
})
class TestHost {
  readonly form = createBusinessForm(inject(NonNullableFormBuilder));
  readonly fields = viewChild.required(BusinessFormFields);
}

describe('BusinessFormFields', () => {
  let fixture: ComponentFixture<TestHost>;
  let host: TestHost;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  function control(field: BusinessFormField): HTMLInputElement | HTMLTextAreaElement {
    return element.querySelector(`[formcontrolname="${field}"]`) as HTMLInputElement;
  }

  function fieldError(field: BusinessFormField): string | undefined {
    return control(field).closest('mat-form-field')?.querySelector('mat-error')?.textContent?.trim();
  }

  function fieldHints(field: BusinessFormField): string[] {
    return Array.from(
      control(field).closest('mat-form-field')?.querySelectorAll('mat-hint') ?? [],
    ).map((hint) => hint.textContent?.trim() ?? '');
  }

  async function type(field: BusinessFormField, value: string, inputType = 'insertText') {
    control(field).value = value;
    control(field).dispatchEvent(new InputEvent('input', { inputType }));
    control(field).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  it('should render the three cards and the six labels', () => {
    const headings = Array.from(element.querySelectorAll('mat-card h2')).map((heading) =>
      heading.textContent?.trim(),
    );
    expect(headings).toEqual(['Informações básicas', 'Endereço', 'Contato']);
    const labels = Array.from(element.querySelectorAll('mat-label')).map((label) =>
      label.textContent?.trim(),
    );
    expect(labels).toEqual([
      'Nome do negócio',
      'Descrição rápida',
      'Descrição completa',
      'Endereço completo',
      'E-mail',
      'Telefone',
    ]);
    expect(fieldHints('details')).toContain(
      'Esta descrição é usada pela IA para encontrar você quando alguém perguntar algo relacionado.',
    );
  });

  it('should mark the required fields', () => {
    expect(control('name').required).toBe(true);
    expect(control('details').required).toBe(true);
    expect(control('address').required).toBe(true);
    expect(control('email').required).toBe(false);
  });

  it('should show messages only after the field was touched', async () => {
    expect(fieldError('name')).toBeUndefined();
    await type('name', '   ');
    expect(fieldError('name')).toBe('Campo obrigatório.');
    await type('email', 'maria@');
    expect(fieldError('email')).toBe('Informe um e-mail válido.');
  });

  it('should show messages when the parent marks the form as touched', async () => {
    host.form.markAllAsTouched();
    await fixture.whenStable();
    expect(fieldError('details')).toBe('Campo obrigatório.');
  });

  it('should mask the phone while typing, stop at 11 digits and keep a longer paste', async () => {
    await type('telephone', '11987654321');
    expect(control('telephone').value).toBe('(11) 98765-4321');
    await type('telephone', '(11) 98765-43219');
    expect(control('telephone').value).toBe('(11) 98765-4321');
    await type('telephone', '+55 11 98765-4321', 'insertFromPaste');
    expect(control('telephone').value).toBe('5511987654321');
    expect(fieldError('telephone')).toBe('Informe um telefone válido com DDD.');
  });

  it('should count the characters of both descriptions', async () => {
    expect(fieldHints('description')).toContain('0/150');
    expect(fieldHints('details')).toContain('0/1000');
    await type('description', 'Você bem alimentado');
    expect(fieldHints('description')).toContain('19/150');
  });

  it('should reflect values set by the parent', async () => {
    host.form.controls.description.setValue('Pet shop');
    await fixture.whenStable();
    expect(control('description').value).toBe('Pet shop');
    expect(fieldHints('description')).toContain('8/150');
  });

  it('should focus the first invalid field in order', async () => {
    host.fields().focusFirstInvalidField();
    expect(document.activeElement).toBe(control('name'));

    host.form.controls.name.setValue('Pet Amigo');
    host.fields().focusFirstInvalidField();
    expect(document.activeElement).toBe(control('details'));
  });
});
