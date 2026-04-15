import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { UpdateUserRequest, User } from '../api/api-types';

@Injectable({ providedIn: 'root' })
export class UsersService {
  constructor(private readonly api: ApiClientService) {}

  getUsers(): Observable<User[]> {
    return this.api.getUsers().pipe(catchError(() => of([])));
  }

  getAgents(): Observable<User[]> {
    return this.getUsers().pipe(map((users) => users.filter((user) => (user.roleNames ?? []).includes('CORRETOR'))));
  }

  updateUser(id: number, payload: UpdateUserRequest): Observable<User | null> {
    return this.api.updateUser(id, payload).pipe(catchError(() => of(null)));
  }

  toggleRole(userId: number, roleName: string, shouldHaveRole: boolean): Observable<User | null> {
    const request$ = shouldHaveRole ? this.api.assignRoleToUser(userId, roleName) : this.api.removeRoleFromUser(userId, roleName);

    return request$.pipe(
      switchMap(() => this.api.getUserById(userId)),
      catchError(() => of(null)),
    );
  }
}
