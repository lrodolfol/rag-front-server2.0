import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { businessEditFailureMessage, mapBusinessEditError } from './business-edit-error.mapper';

describe('business-edit-error.mapper', () => {
  describe('mapBusinessEditError', () => {
    for (const status of [400, 422]) {
      it(`should map ${status} to invalid-data`, () => {
        const error = new HttpErrorResponse({ status, error: { message: 'detalhe técnico' } });
        expect(mapBusinessEditError(error)).toEqual({ kind: 'invalid-data' });
      });
    }

    it('should map 404 to not-found', () => {
      expect(mapBusinessEditError(new HttpErrorResponse({ status: 404 }))).toEqual({
        kind: 'not-found',
      });
    });

    for (const status of [0, 403, 409, 500, 503]) {
      it(`should map ${status} to generic`, () => {
        expect(mapBusinessEditError(new HttpErrorResponse({ status }))).toEqual({
          kind: 'generic',
        });
      });
    }

    it('should map a timeout and unknown errors to generic', () => {
      expect(mapBusinessEditError(new TimeoutError())).toEqual({ kind: 'generic' });
      expect(mapBusinessEditError('x')).toEqual({ kind: 'generic' });
    });
  });

  describe('businessEditFailureMessage', () => {
    it('should return the front-end text for each failure', () => {
      expect(businessEditFailureMessage({ kind: 'generic' })).toBe(
        'Não foi possível atualizar seu negócio agora. Tente novamente em instantes.',
      );
      expect(businessEditFailureMessage({ kind: 'invalid-data' })).toBe(
        'Verifique os dados informados e tente novamente.',
      );
      expect(businessEditFailureMessage({ kind: 'not-found' })).toBe(
        'Seu negócio não foi encontrado.',
      );
    });
  });
});
