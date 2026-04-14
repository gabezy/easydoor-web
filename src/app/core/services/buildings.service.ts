import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import { Building, CreateBuildingRequest, PropertyListItem } from '../api/api-types';

@Injectable({ providedIn: 'root' })
export class BuildingsService {
  constructor(private readonly api: ApiClientService) {}

  getFeaturedProperties(): Observable<PropertyListItem[]> {
    return this.getPublicProperties().pipe(map((properties) => properties.slice(0, 3)));
  }

  getPublicProperties(): Observable<PropertyListItem[]> {
    return this.api.getBuildings().pipe(
      map((buildings) => (buildings ?? []).map((building) => this.mapBuildingToProperty(building))),
      catchError(() => of([])),
    );
  }

  getPropertyById(id: number): Observable<PropertyListItem | null> {
    return this.getPublicProperties().pipe(map((properties) => properties.find((property) => property.id === id) ?? null));
  }

  getManageableBuildings(): Observable<Building[]> {
    return this.api.getBuildings().pipe(
      map((buildings) => buildings ?? []),
      catchError(() => of([])),
    );
  }

  createBuilding(payload: CreateBuildingRequest): Observable<void> {
    return this.api.createBuilding(payload);
  }

  private mapBuildingToProperty(building: Building): PropertyListItem {
    return {
      id: building.id ?? 0,
      name: building.name ?? 'Imovel EasyDoor',
      neighborhood: building.address?.address ?? '',
      city: building.address?.city ?? 'Cidade nao informada',
      state: building.address?.state ?? 'UF',
      area: building.area ?? 0,
      description: building.description ?? '',
      image: '',
      badge: '',
    };
  }
}
