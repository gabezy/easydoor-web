import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import {
  Appointment,
  AppointmentFilters,
  AppointmentStatus,
  AppointmentStatusAction,
  CreateAppointmentRequest,
} from '../api/api-types';

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  constructor(private readonly api: ApiClientService) {}

  getAppointments(filters: AppointmentFilters = {}): Observable<Appointment[]> {
    return this.api.getAppointments(filters).pipe(catchError(() => of([])));
  }

  getAppointmentById(id: number): Observable<Appointment | null> {
    return this.api.getAppointmentById(id).pipe(catchError(() => of(null)));
  }

  createAppointment(payload: CreateAppointmentRequest): Observable<void> {
    return this.api.createAppointment(payload);
  }

  applyStatusAction(appointmentId: number, action: AppointmentStatusAction): Observable<Appointment | null> {
    return throwError(() => new Error(`A API atual nao oferece suporte para a acao "${action}" no agendamento ${appointmentId}.`));
  }

  deriveStatus(appointment: Appointment): AppointmentStatus {
    if (appointment.finishedAt) {
      return 'finalizado';
    }

    if (appointment.canceledAt) {
      return 'cancelado';
    }

    if (appointment.approvedAt) {
      return 'aprovado';
    }

    return 'pendente';
  }

  getClientAppointments(clientId: number): Observable<Appointment[]> {
    return this.getAppointments({ clientId });
  }
}
