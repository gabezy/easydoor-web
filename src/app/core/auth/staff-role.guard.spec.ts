import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { staffRoleGuard } from './staff-role.guard';

describe('staffRoleGuard', () => {
  function setup(hasRole: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            hasRole: () => hasRole,
          },
        },
      ],
    });
  }

  it('allows access when the user has one of the allowed roles', () => {
    setup(true);

    const result = TestBed.runInInjectionContext(() => staffRoleGuard(['ADMIN'])({} as never, {} as never));

    expect(result).toBe(true);
  });

  it('redirects to /staff when the role is missing', () => {
    setup(false);
    const router = TestBed.inject(Router);

    const result = TestBed.runInInjectionContext(() => staffRoleGuard(['ADMIN'])({} as never, {} as never)) as UrlTree;

    expect(router.serializeUrl(result)).toBe('/staff');
  });
});
