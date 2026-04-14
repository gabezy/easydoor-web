import { Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { Permission, Role } from '../api/api-types';

@Injectable({ providedIn: 'root' })
export class RolesService {
  constructor(private readonly api: ApiClientService) {}

  getRoles(): Observable<Role[]> {
    return this.api.getRoles().pipe(catchError(() => of([])));
  }

  getPermissions(): Observable<Permission[]> {
    return this.api.getPermissions().pipe(catchError(() => of([])));
  }
}
