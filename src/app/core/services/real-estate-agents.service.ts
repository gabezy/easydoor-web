import { Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { CreateRealEstateAgentRequest, RealEstateAgentListItem } from '../api/api-types';

@Injectable({ providedIn: 'root' })
export class RealEstateAgentsService {
  constructor(private readonly api: ApiClientService) {}

  getAgents(): Observable<RealEstateAgentListItem[]> {
    return this.api.getRealEstateAgents().pipe(catchError(() => of([])));
  }

  createAgent(payload: CreateRealEstateAgentRequest): Observable<void> {
    return this.api.createRealEstateAgent(payload);
  }
}
