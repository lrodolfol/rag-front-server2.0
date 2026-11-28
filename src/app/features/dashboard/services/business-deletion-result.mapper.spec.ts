import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import {
  errorToBusinessDeletionResult,
  toBusinessDeletionResult,
} from './business-deletion-result.mapper';

const NOT_FOUND_BODY = {
  statusCode: 404,
  success: false,
  message: 'Não há negócio cadastrado para este cliente.',
  data: null,
  error: {
    title: 'Recurso não encontrado',
    status: 404,
    detail: 'Não há negócio cadastrado para este cliente.',
    instance: '/api/v1/1/business',
    correlationId: '2ca7afb8-50c1-4bd4-a9f3-41bc3c23fbb6',
  },
};

function httpError(status: number, error: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error, url: 'http://api.test/api/v1/1/business' });
}

describe('toBusinessDeletionResult', () => {
  it('should be deleted for an object body with success true', () => {
    expect(
      toBusinessDeletionResult({
        statusCode: 200,
        success: true,
        message: 'Negócio removido com sucesso.',
        data: null,
        error: null,
      }),
    ).toBe('deleted');
  });

  it('should be deleted for an object body without success', () => {
    expect(toBusinessDeletionResult({ statusCode: 200 })).toBe('deleted');
  });

  const failures: readonly [string, unknown][] = [
    ['success false', { success: false }],
    ['null', null],
    ['a string', 'ok'],
    ['a number', 200],
  ];
  for (const [label, body] of failures) {
    it(`should be failed for ${label}`, () => {
      expect(toBusinessDeletionResult(body)).toBe('failed');
    });
  }
});

describe('errorToBusinessDeletionResult', () => {
  it('should be deleted on HTTP 404 (no business for the client)', () => {
    expect(errorToBusinessDeletionResult(httpError(404, NOT_FOUND_BODY))).toBe('deleted');
  });

  const failures: readonly [string, unknown][] = [
    ['a network/CORS error (status 0)', httpError(0)],
    ['HTTP 400', httpError(400)],
    ['HTTP 500', httpError(500)],
    ['HTTP 503', httpError(503)],
    ['a TimeoutError', new TimeoutError()],
    ['a generic Error', new Error('falhou')],
  ];
  for (const [label, error] of failures) {
    it(`should be failed on ${label}`, () => {
      expect(errorToBusinessDeletionResult(error)).toBe('failed');
    });
  }
});
