import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import {
  errorToBusinessEditLoadResult,
  toBusinessEditLoadResult,
} from './business-edit-load.mapper';

const BUSINESS = {
  name: ' pet_amigo ',
  description: 'pet shop e cuidados para animais',
  email: 'atendimento@petamigo.com.br',
  telephone: '35995678901',
  address: 'avenida das acacias - 310',
  details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
  createdAt: '2026-11-01T14:32:10+00:00',
  updatedAt: '2026-11-20T09:15:44+00:00',
};

function body(business: unknown, extra: object = {}): object {
  return {
    statusCode: 200,
    success: true,
    message: 'ok',
    data: { client: { id: 7 }, business },
    error: null,
    ...extra,
  };
}

describe('business-edit-load.mapper', () => {
  describe('toBusinessEditLoadResult', () => {
    it('should map a complete business without trimming and with the phone mask', () => {
      expect(toBusinessEditLoadResult(body(BUSINESS))).toEqual({
        kind: 'found',
        value: {
          name: ' pet_amigo ',
          description: 'pet shop e cuidados para animais',
          details: 'O Pet Amigo oferece banho e tosa, produtos para cães e gatos.',
          address: 'avenida das acacias - 310',
          email: 'atendimento@petamigo.com.br',
          telephone: '(35) 99567-8901',
        },
      });
    });

    for (const [label, value] of [
      ['missing', undefined],
      ['null', null],
      ['not a string', 42],
    ] as const) {
      it(`should turn ${label} optional fields into empty strings`, () => {
        const business: Record<string, unknown> = { name: 'pet_amigo' };
        for (const key of ['description', 'details', 'address', 'email', 'telephone']) {
          if (value !== undefined) {
            business[key] = value;
          }
        }
        expect(toBusinessEditLoadResult(body(business))).toEqual({
          kind: 'found',
          value: {
            name: 'pet_amigo',
            description: '',
            details: '',
            address: '',
            email: '',
            telephone: '',
          },
        });
      });
    }

    it('should return not-found when data.business is null', () => {
      expect(toBusinessEditLoadResult(body(null))).toEqual({ kind: 'not-found' });
    });

    const invalid: readonly [string, unknown][] = [
      ['a non object body', 'texto'],
      ['null', null],
      ['success false', body(BUSINESS, { success: false })],
      ['data not an object', { success: true, data: null }],
      ['business not an object', body('negócio')],
      ['a blank name', body({ ...BUSINESS, name: '   ' })],
      ['a missing name', body({ ...BUSINESS, name: undefined })],
    ];
    for (const [label, response] of invalid) {
      it(`should return invalid for ${label}`, () => {
        expect(toBusinessEditLoadResult(response)).toEqual({ kind: 'invalid' });
      });
    }
  });

  describe('errorToBusinessEditLoadResult', () => {
    it('should return not-found on 404', () => {
      const error = new HttpErrorResponse({ status: 404 });
      expect(errorToBusinessEditLoadResult(error)).toEqual({ kind: 'not-found' });
    });

    for (const error of [
      new HttpErrorResponse({ status: 0 }),
      new HttpErrorResponse({ status: 500 }),
      new HttpErrorResponse({ status: 503 }),
      new TimeoutError(),
      new Error('x'),
    ]) {
      it(`should return invalid for ${error.constructor.name} ${'status' in error ? error.status : ''}`, () => {
        expect(errorToBusinessEditLoadResult(error)).toEqual({ kind: 'invalid' });
      });
    }
  });
});
