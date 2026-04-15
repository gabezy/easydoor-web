import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/app.tokens';
import {
  Appointment,
  AppointmentApprovalRequest,
  AppointmentFilters,
  Building,
  CreateAppointmentRequest,
  CreateBuildingRequest,
  CreateLockerRequest,
  CreateRealEstateAgentRequest,
  LoginRequest,
  Locker,
  Permission,
  RefreshTokenRequest,
  RealEstateAgentListItem,
  RegisterRequest,
  Role,
  SimpleMessageResponse,
  TokenResponse,
  UpdateUserRequest,
  User,
} from './api-types';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);

  constructor(@Inject(API_BASE_URL) private readonly apiBaseUrl: string) {}

  registerClient(payload: RegisterRequest): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.apiBaseUrl}/auth/register/client`, payload);
  }

  login(payload: LoginRequest): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.apiBaseUrl}/auth/login`, payload);
  }

  refresh(payload: RefreshTokenRequest): Observable<TokenResponse> {
    return this.http.post<TokenResponse>(`${this.apiBaseUrl}/auth/refresh`, payload);
  }

  logout(payload: RefreshTokenRequest): Observable<SimpleMessageResponse> {
    return this.http.post<SimpleMessageResponse>(`${this.apiBaseUrl}/auth/logout`, payload);
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiBaseUrl}/users`);
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiBaseUrl}/users/${id}`);
  }

  updateUser(id: number, payload: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiBaseUrl}/users/${id}`, payload);
  }

  deactivateUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/users/${id}`);
  }

  assignRoleToUser(id: number, roleName: string): Observable<SimpleMessageResponse> {
    return this.http.post<SimpleMessageResponse>(`${this.apiBaseUrl}/users/${id}/roles/${roleName}`, {});
  }

  removeRoleFromUser(id: number, roleName: string): Observable<SimpleMessageResponse> {
    return this.http.delete<SimpleMessageResponse>(`${this.apiBaseUrl}/users/${id}/roles/${roleName}`);
  }

  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.apiBaseUrl}/roles`);
  }

  getPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(`${this.apiBaseUrl}/roles/permissions`);
  }

  getBuildings(): Observable<Building[] | null> {
    return this.http.get<Building[] | null>(`${this.apiBaseUrl}/buildings`);
  }

  createBuilding(payload: CreateBuildingRequest): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/buildings`, payload);
  }

  createLocker(payload: CreateLockerRequest): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/lockers`, payload);
  }

  getLockers(): Observable<Locker[]> {
    return this.http.get<Locker[]>(`${this.apiBaseUrl}/lockers`);
  }

  getRealEstateAgents(): Observable<RealEstateAgentListItem[]> {
    return this.http.get<RealEstateAgentListItem[]>(`${this.apiBaseUrl}/real-estate-agents`);
  }

  createRealEstateAgent(payload: CreateRealEstateAgentRequest): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/real-estate-agents`, payload);
  }

  getAppointments(filters: AppointmentFilters = {}): Observable<Appointment[]> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<Appointment[]>(`${this.apiBaseUrl}/appointments`, { params });
  }

  getAppointmentById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiBaseUrl}/appointments/${id}`);
  }

  createAppointment(payload: CreateAppointmentRequest): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/appointments`, payload);
  }

  updateAppointmentApproval(id: number, payload: AppointmentApprovalRequest): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.apiBaseUrl}/appointments/${id}/approval`, payload);
  }
}
