import { Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { CreateLockerRequest, Locker } from '../api/api-types';

@Injectable({ providedIn: 'root' })
export class LockersService {
  constructor(private readonly api: ApiClientService) {}

  getLockers(): Observable<Locker[]> {
    return this.api.getLockers().pipe(catchError(() => of([])));
  }

  createLocker(payload: CreateLockerRequest): Observable<void> {
    return this.api.createLocker(payload);
  }
}
