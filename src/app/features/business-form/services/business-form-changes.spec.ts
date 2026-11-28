import { BusinessFormValue } from '../models/business-form-value';
import { hasBusinessChanges } from './business-form-changes';

const INITIAL: BusinessFormValue = {
  name: 'pet_amigo',
  description: 'pet shop e cuidados para animais',
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
  address: 'avenida das acacias - 310',
  email: 'atendimento@petamigo.com.br',
  telephone: '(35) 99567-8901',
};

describe('hasBusinessChanges', () => {
  it('should report no change when nothing was touched', () => {
    expect(hasBusinessChanges({ ...INITIAL }, INITIAL)).toBe(false);
  });

  it('should ignore spaces added at the ends', () => {
    const padded = { ...INITIAL, name: '  pet_amigo  ', email: ' atendimento@petamigo.com.br' };
    expect(hasBusinessChanges(padded, INITIAL)).toBe(false);
  });

  it('should report no change when a field is edited and put back', () => {
    const edited = { ...INITIAL, address: 'avenida das acacias - 311' };
    expect(hasBusinessChanges(edited, INITIAL)).toBe(true);
    expect(hasBusinessChanges({ ...edited, address: INITIAL.address }, INITIAL)).toBe(false);
  });

  it('should compare the phone by its digits', () => {
    expect(hasBusinessChanges({ ...INITIAL, telephone: '35995678901' }, INITIAL)).toBe(false);
  });

  it('should report a change when an optional value is cleared', () => {
    expect(hasBusinessChanges({ ...INITIAL, description: '' }, INITIAL)).toBe(true);
    expect(hasBusinessChanges({ ...INITIAL, email: '   ' }, INITIAL)).toBe(true);
    expect(hasBusinessChanges({ ...INITIAL, telephone: '' }, INITIAL)).toBe(true);
  });

  it('should report a change for any different inner character', () => {
    expect(hasBusinessChanges({ ...INITIAL, name: 'pet amigo' }, INITIAL)).toBe(true);
    expect(hasBusinessChanges({ ...INITIAL, details: `${INITIAL.details}!` }, INITIAL)).toBe(true);
    expect(hasBusinessChanges({ ...INITIAL, telephone: '(35) 99567-8902' }, INITIAL)).toBe(true);
  });
});
