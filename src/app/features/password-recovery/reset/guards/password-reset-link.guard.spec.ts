import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  GuardResult,
  MaybeAsync,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { PasswordResetLinkHolder } from '../services/password-reset-link.holder';
import { passwordResetLinkGuard } from './password-reset-link.guard';

describe('passwordResetLinkGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  function runGuard(params: Record<string, string>): MaybeAsync<GuardResult> {
    const route = { paramMap: convertToParamMap(params) } as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() =>
      passwordResetLinkGuard(route, {} as RouterStateSnapshot),
    );
  }

  function expectRedirect(result: MaybeAsync<GuardResult>): void {
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/reset-password');
  }

  it('should hold a complete link and redirect to /reset-password', () => {
    const params = { clientIdentificationHash: 'Uk3zq5g0', keyHash: 'CH-TY4_7' };

    expectRedirect(runGuard(params));
    expect(TestBed.inject(PasswordResetLinkHolder).take()).toEqual(params);
  });

  const broken: readonly [string, Record<string, string>][] = [
    ['a malformed link', { clientIdentificationHash: 'a b', keyHash: 'key' }],
    ['a link without keyHash', { clientIdentificationHash: 'client' }],
  ];
  for (const [label, params] of broken) {
    it(`should redirect with nothing held for ${label}`, () => {
      const holder = TestBed.inject(PasswordResetLinkHolder);
      holder.set({ clientIdentificationHash: 'old', keyHash: 'old' });

      expectRedirect(runGuard(params));
      expect(holder.take()).toBeNull();
    });
  }
});
