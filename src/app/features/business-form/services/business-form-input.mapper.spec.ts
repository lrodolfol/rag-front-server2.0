import { BusinessFormValue } from '../models/business-form-value';
import { toBusinessFormInput, toBusinessRequestDto } from './business-form-input.mapper';

const FORM_VALUE: BusinessFormValue = {
  name: '  pet_amigo  ',
  description: ' pet shop e cuidados para animais ',
  details: '  O Pet Amigo oferece banho e tosa.  ',
  address: ' avenida das acacias - 310 ',
  email: ' atendimento@petamigo.com.br ',
  telephone: '(35) 99567-8901',
};

describe('business-form-input.mapper', () => {
  describe('toBusinessFormInput', () => {
    it('should trim every field and keep only the phone digits', () => {
      expect(toBusinessFormInput(FORM_VALUE)).toEqual({
        name: 'pet_amigo',
        description: 'pet shop e cuidados para animais',
        details: 'O Pet Amigo oferece banho e tosa.',
        address: 'avenida das acacias - 310',
        email: 'atendimento@petamigo.com.br',
        telephone: '35995678901',
      });
    });

    it('should turn empty or blank optional fields into null', () => {
      const input = toBusinessFormInput({
        ...FORM_VALUE,
        description: '   ',
        email: '',
        telephone: '() -',
      });
      expect(input.description).toBeNull();
      expect(input.email).toBeNull();
      expect(input.telephone).toBeNull();
    });
  });

  describe('toBusinessRequestDto', () => {
    it('should copy the input and rename description to descricao and details to detalhes', () => {
      const input = toBusinessFormInput({ ...FORM_VALUE, email: '' });
      const dto = toBusinessRequestDto(input);
      expect(dto).toEqual({
        name: 'pet_amigo',
        descricao: 'pet shop e cuidados para animais',
        email: null,
        address: 'avenida das acacias - 310',
        telephone: '35995678901',
        detalhes: 'O Pet Amigo oferece banho e tosa.',
      });
      expect(dto).not.toHaveProperty('description');
      expect(dto).not.toHaveProperty('details');
    });

    it('should send descricao as null when the quick description is blank', () => {
      const input = toBusinessFormInput({ ...FORM_VALUE, description: '   ' });
      expect(toBusinessRequestDto(input).descricao).toBeNull();
    });
  });
});
