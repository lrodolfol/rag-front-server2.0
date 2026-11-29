import { convertToParamMap } from '@angular/router';
import { toConfirmationLink } from './confirmation-link.mapper';

const CLIENT_HASH = 'Uk3zq5g0UsLHl7rhilhDbw';
const KEY_HASH = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s';

describe('toConfirmationLink', () => {
  it('should read both values of a complete link', () => {
    const params = { clientIdentificationHash: CLIENT_HASH, keyHash: KEY_HASH };

    expect(toConfirmationLink(convertToParamMap(params))).toEqual(params);
  });

  const missing: readonly [string, Record<string, string>][] = [
    ['without keyHash', { clientIdentificationHash: CLIENT_HASH }],
    ['without clientIdentificationHash', { keyHash: KEY_HASH }],
    ['with empty values', { clientIdentificationHash: '', keyHash: '' }],
  ];
  for (const [label, params] of missing) {
    it(`should return null ${label}`, () => {
      expect(toConfirmationLink(convertToParamMap(params))).toBeNull();
    });
  }

  for (const value of [' abc', 'a b', 'abc ', 'abc%20', 'a.b', 'a/b']) {
    it(`should return null for the value ${JSON.stringify(value)}`, () => {
      const asClient = { clientIdentificationHash: value, keyHash: KEY_HASH };
      const asKey = { clientIdentificationHash: CLIENT_HASH, keyHash: value };

      expect(toConfirmationLink(convertToParamMap(asClient))).toBeNull();
      expect(toConfirmationLink(convertToParamMap(asKey))).toBeNull();
    });
  }
});
