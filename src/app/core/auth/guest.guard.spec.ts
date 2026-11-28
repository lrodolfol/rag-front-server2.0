import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { guestGuard } from './guest.guard';
import { AUTH_SESSION_STORAGE_KEY } from './auth-session.service';

let guestOnlyInstances = 0;

@Component({ template: '<p>login</p>' })
class GuestOnlyStub {
  constructor() {
    guestOnlyInstances++;
  }
}

@Component({ template: '<p>dashboard</p>' })
class DashboardStub {}

const VALID_SESSION = {
  accessToken: 'eyJhbGciOi.token.assinatura',
  tokenType: 'Bearer',
  expiresAt: '2999-01-01T00:00:00Z',
  clientId: 42,
};

describe('guestGuard', () => {
  let harness: RouterTestingHarness;
  let httpTesting: HttpTestingController;
  let consoleSpies: ReturnType<typeof vi.spyOn>[];

  beforeEach(async () => {
    sessionStorage.clear();
    guestOnlyInstances = 0;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'dashboard', component: DashboardStub },
          { path: 'login', component: GuestOnlyStub, canActivate: [guestGuard] },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    consoleSpies = (['error', 'warn', 'log'] as const).map((method) => vi.spyOn(console, method));
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => {
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
    httpTesting.verify();
    sessionStorage.clear();
  });

  async function open(): Promise<string> {
    await harness.navigateByUrl('/login');
    return TestBed.inject(Router).url;
  }

  it('should redirect to /dashboard with a valid session and never create the page', async () => {
    sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(VALID_SESSION));
    expect(await open()).toBe('/dashboard');
    expect(guestOnlyInstances).toBe(0);
    expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).not.toBeNull();
  });

  it('should activate the route without a session', async () => {
    expect(await open()).toBe('/login');
    expect(guestOnlyInstances).toBe(1);
  });

  it('should activate the route and drop an expired session', async () => {
    sessionStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify({ ...VALID_SESSION, expiresAt: '2000-01-01T00:00:00Z' }),
    );
    expect(await open()).toBe('/login');
    expect(guestOnlyInstances).toBe(1);
    expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
  });

  it('should activate the route and drop a malformed session', async () => {
    sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, '{não é json');
    expect(await open()).toBe('/login');
    expect(guestOnlyInstances).toBe(1);
    expect(sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
  });
});
