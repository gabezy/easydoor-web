import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap, throwError, switchMap } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { LoginRequest, StaffSession, TokenResponse } from '../api/api-types';
import { BrowserStorageService } from '../platform/browser-storage.service';
import { STAFF_SESSION_KEY } from '../state/session.constants';
import { decodeTokenClaims, readNumberClaim, readStringArrayClaim, readStringClaim } from './token-claims.util';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiClientService);
  private readonly storage = inject(BrowserStorageService);
  private readonly router = inject(Router);

  private readonly sessionState = signal<StaffSession | null>(this.readStoredSession());

  readonly session = this.sessionState.asReadonly();
  readonly isAuthenticated = computed(() => {
    const session = this.sessionState();
    return !!session && session.expiresAt > Date.now();
  });
  readonly userId = computed(() => this.sessionState()?.userId ?? null);
  readonly roles = computed(() => this.sessionState()?.roles ?? []);
  readonly permissions = computed(() => this.sessionState()?.permissions ?? []);
  readonly displayName = computed(() => this.sessionState()?.username ?? 'Equipe EasyDoor');

  login(credentials: LoginRequest): Observable<StaffSession> {
    return this.api.login(credentials).pipe(
      switchMap(token => {
        if (token.type === 'CLIENT') {
          return throwError(() => new Error('Credenciais inválidas para acesso administrativo'));
        }

        return of(this.buildSession(token, credentials.username));
      }),
      tap((session) => this.persistSession(session)),
    );
  }

  refreshSession(): Observable<StaffSession | null> {
    const current = this.sessionState();
    if (!current?.refreshToken) {
      return of(null);
    }

    return this.api.refresh({ refreshToken: current.refreshToken }).pipe(
      map((token) => this.buildSession(token, current.username)),
      tap((session) => this.persistSession(session)),
      catchError((error) => {
        this.clearSession();
        return throwError(() => error);
      }),
    );
  }

  logout(): Observable<void> {
    const current = this.sessionState();
    const request$ = current?.refreshToken
      ? this.api.logout({ refreshToken: current.refreshToken }).pipe(map(() => undefined))
      : of(undefined);

    return request$.pipe(
      catchError(() => of(undefined)),
      tap(() => {
        this.clearSession();
        void this.router.navigateByUrl('/staff/login');
      }),
      map(() => undefined),
    );
  }

  hasRole(role: string): boolean {
    return this.roles().includes(role);
  }

  canManageUsers(): boolean {
    return this.permissions().includes('users.manage') || this.hasRole('ADMIN');
  }

  canManageLockers(): boolean {
    return this.hasRole('ADMIN');
  }

  canManageAgents(): boolean {
    return this.hasRole('ADMIN');
  }

  canApproveAppointments(): boolean {
    return this.hasRole('ADMIN') || this.permissions().includes('APPROVE_APPOINTMENTS');
  }

  clearSession(): void {
    this.sessionState.set(null);
    this.storage.removeItem(STAFF_SESSION_KEY);
  }

  private persistSession(session: StaffSession): void {
    this.sessionState.set(session);
    this.storage.setItem(STAFF_SESSION_KEY, JSON.stringify(session));
  }

  private readStoredSession(): StaffSession | null {
    const raw = this.storage.getItem(STAFF_SESSION_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as StaffSession;
    } catch {
      this.storage.removeItem(STAFF_SESSION_KEY);
      return null;
    }
  }

  private buildSession(token: TokenResponse, fallbackUsername: string): StaffSession {
    const claims = decodeTokenClaims(token.accessToken);
    const username = readStringClaim(claims, ['preferred_username', 'username', 'sub']) ?? fallbackUsername;
    const roles = readStringArrayClaim(claims, ['roles', 'role', 'authorities',]);
    const permissions = readStringArrayClaim(claims, ['permissions', 'groups', 'authorities', 'scope', 'scp']);

    return {
      userId: readNumberClaim(claims, ['userId', 'user_id', 'id']),
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: Date.now() + token.expiresIn * 1000,
      tokenType: token.tokenType,
      username,
      roles,
      permissions,
    };
  }
}
