import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap, throwError, switchMap } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { ClientSession, LoginRequest, RegisterRequest, TokenResponse } from '../api/api-types';
import { BrowserStorageService } from '../platform/browser-storage.service';
import { CLIENT_SESSION_KEY } from '../state/session.constants';
import { decodeTokenClaims, readNumberClaim, readStringClaim } from './token-claims.util';

@Injectable({ providedIn: 'root' })
export class ClientAuthService {
  private readonly api = inject(ApiClientService);
  private readonly storage = inject(BrowserStorageService);
  private readonly router = inject(Router);

  private readonly sessionState = signal<ClientSession | null>(this.readStoredSession());

  readonly session = this.sessionState.asReadonly();
  readonly isAuthenticated = computed(() => {
    const session = this.sessionState();
    return !!session && session.expiresAt > Date.now();
  });
  readonly userId = computed(() => this.sessionState()?.userId ?? null);
  readonly displayName = computed(() => this.sessionState()?.name ?? 'Cliente EasyDoor');

  login(credentials: LoginRequest): Observable<ClientSession> {
    return this.api.login(credentials).pipe(
      switchMap(token => {
        if (token.type === 'STAFF') {
          return throwError(() => new Error('Credenciais inválidas para acesso de cliente'));
        }

        return of(this.buildSession(token, { username: credentials.username }));
      }),
      tap((session) => this.persistSession(session)),
      catchError((error) => throwError(() => error)),
    );
  }

  register(payload: RegisterRequest): Observable<ClientSession> {
    return this.api.registerClient(payload).pipe(
      map((token) =>
        this.buildSession(token, {
          username: payload.username,
          email: payload.email,
          name: payload.name,
          cpf: payload.cpf,
        }),
      ),
      tap((session) => this.persistSession(session)),
      catchError((error) => throwError(() => error)),
    );
  }

  refreshSession(): Observable<ClientSession | null> {
    const current = this.sessionState();
    if (!current?.refreshToken) {
      return of(null);
    }

    return this.api.refresh({ refreshToken: current.refreshToken }).pipe(
      map((token) => ({
        ...current,
        accessToken: token.accessToken,
        refreshToken: token.refreshToken,
        tokenType: token.tokenType,
        expiresAt: Date.now() + token.expiresIn * 1000,
      })),
      tap((session) => this.persistSession(session)),
      catchError((error) => {
        this.clearSession();
        return throwError(() => error);
      }),
    );
  }

  logout(redirectTo = '/cliente/login'): Observable<void> {
    const current = this.sessionState();
    const request$ = current?.refreshToken
      ? this.api.logout({ refreshToken: current.refreshToken }).pipe(map(() => undefined))
      : of(undefined);

    return request$.pipe(
      catchError(() => of(undefined)),
      tap(() => {
        this.clearSession();
        void this.router.navigateByUrl(redirectTo);
      }),
      map(() => undefined),
    );
  }

  clearSession(): void {
    this.sessionState.set(null);
    this.storage.removeItem(CLIENT_SESSION_KEY);
  }

  private persistSession(session: ClientSession): void {
    this.sessionState.set(session);
    this.storage.setItem(CLIENT_SESSION_KEY, JSON.stringify(session));
  }

  private readStoredSession(): ClientSession | null {
    const raw = this.storage.getItem(CLIENT_SESSION_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as ClientSession;
    } catch {
      this.storage.removeItem(CLIENT_SESSION_KEY);
      return null;
    }
  }

  private buildSession(token: TokenResponse, fallback: Partial<ClientIdentity>): ClientSession {
    const claims = decodeTokenClaims(token.accessToken);

    return {
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: Date.now() + token.expiresIn * 1000,
      tokenType: token.tokenType,
      userId: readNumberClaim(claims, ['clientId', 'client_id', 'userId', 'user_id', 'id']),
      username: readStringClaim(claims, ['preferred_username', 'username', 'sub']) ?? fallback.username ?? '',
      email: readStringClaim(claims, ['email']) ?? fallback.email ?? '',
      name: readStringClaim(claims, ['name', 'given_name']) ?? fallback.name ?? fallback.username ?? '',
      cpf: readStringClaim(claims, ['cpf']) ?? fallback.cpf ?? '',
    };
  }
}

interface ClientIdentity {
  id?: number | null;
  username: string;
  email: string;
  name: string;
  cpf: string;
}
