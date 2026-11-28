import { TestBed } from '@angular/core/testing';
import { NonNullableFormBuilder } from '@angular/forms';
import { BusinessFormGroup, createBusinessForm } from './business-form.factory';

describe('createBusinessForm', () => {
  let form: BusinessFormGroup;

  beforeEach(() => {
    form = createBusinessForm(TestBed.inject(NonNullableFormBuilder));
  });

  function errorsFor(field: keyof BusinessFormGroup['controls'], value: string) {
    const control = form.controls[field];
    control.setValue(value);
    return control.errors;
  }

  it('should start every field empty', () => {
    expect(form.getRawValue()).toEqual({
      name: '',
      description: '',
      details: '',
      address: '',
      email: '',
      telephone: '',
    });
  });

  it('should validate the name (required, not blank, 2..100 trimmed)', () => {
    expect(errorsFor('name', '')).toHaveProperty('required');
    expect(errorsFor('name', '   ')).toHaveProperty('blank');
    expect(errorsFor('name', ' a ')).toHaveProperty('trimmedMinLength');
    expect(errorsFor('name', 'a'.repeat(101))).toHaveProperty('maxlength');
    expect(errorsFor('name', 'ab')).toBeNull();
  });

  it('should keep the quick description optional up to 150 characters', () => {
    expect(errorsFor('description', '')).toBeNull();
    expect(errorsFor('description', 'a'.repeat(151))).toHaveProperty('maxlength');
  });

  it('should validate the details (required, 20..1000 trimmed)', () => {
    expect(errorsFor('details', '')).toHaveProperty('required');
    expect(errorsFor('details', '  curto  ')).toHaveProperty('trimmedMinLength');
    expect(errorsFor('details', 'a'.repeat(1001))).toHaveProperty('maxlength');
    expect(errorsFor('details', 'a'.repeat(20))).toBeNull();
  });

  it('should validate the address (required, 5..200 trimmed)', () => {
    expect(errorsFor('address', '   ')).toHaveProperty('blank');
    expect(errorsFor('address', 'Rua')).toHaveProperty('trimmedMinLength');
    expect(errorsFor('address', 'a'.repeat(201))).toHaveProperty('maxlength');
    expect(errorsFor('address', 'Rua A')).toBeNull();
  });

  it('should keep the e-mail optional but valid up to 150 characters', () => {
    expect(errorsFor('email', '')).toBeNull();
    expect(errorsFor('email', 'maria@')).toHaveProperty('email');
    expect(errorsFor('email', `${'a'.repeat(140)}@example.com`)).toHaveProperty('maxlength');
  });

  it('should accept an empty phone or 10/11 digits', () => {
    expect(errorsFor('telephone', '')).toBeNull();
    expect(errorsFor('telephone', '(11) 3333-3333')).toBeNull();
    expect(errorsFor('telephone', '1199')).toEqual({ phone: true });
  });
});
