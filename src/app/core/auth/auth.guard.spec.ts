import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  function setup(isAuthenticated: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: signal(isAuthenticated),
          },
        },
      ],
    });
  }

  it('allows navigation when the user is authenticated', () => {
    setup(true);

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/staff/agendamentos' } as never),
    );

    expect(result).toBe(true);
  });

  it('redirects anonymous users to the staff login page', () => {
    setup(false);
    const router = TestBed.inject(Router);

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, { url: '/staff/imoveis' } as never),
    ) as UrlTree;

    expect(router.serializeUrl(result)).toContain('/staff/login');
    expect(router.serializeUrl(result)).toContain('returnUrl=%2Fstaff%2Fimoveis');
  });
});
