import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { ClientAuthService } from './client-auth.service';
import { clientGuard } from './client.guard';

describe('clientGuard', () => {
  function setup(isAuthenticated: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ClientAuthService,
          useValue: {
            isAuthenticated: signal(isAuthenticated),
          },
        },
      ],
    });
  }

  it('allows navigation when the client is authenticated', () => {
    setup(true);

    const result = TestBed.runInInjectionContext(() =>
      clientGuard({} as never, { url: '/cliente/apontamentos' } as never),
    );

    expect(result).toBe(true);
  });

  it('redirects anonymous clients to /cliente/login', () => {
    setup(false);
    const router = TestBed.inject(Router);

    const result = TestBed.runInInjectionContext(() =>
      clientGuard({} as never, { url: '/cliente' } as never),
    ) as UrlTree;

    expect(router.serializeUrl(result)).toContain('/cliente/login');
  });
});
