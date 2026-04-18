import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';
import {
  Appointment,
  AppointmentApprovalRequest,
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

  applyStatusAction(appointmentId: number, action: AppointmentStatusAction, approvedUserId: number): Observable<Appointment | null> {
    if (action === 'finish') {
      return throwError(() => new Error(`A acao "${action}" nao esta disponivel para este fluxo.`));
    }

    const payload: AppointmentApprovalRequest = {
      approvedUserId,
      approved: action === 'approve',
    };

    return this.api.updateAppointmentApproval(appointmentId, payload).pipe(catchError(() => of(null)));
  }

  deriveStatus(appointment: Appointment): AppointmentStatus {
    if (appointment.finishedAt) {
      return 'finalizado';
    }

    if (appointment.rejectedAt) {
      return 'reprovado';
    }

    if (appointment.approvedAt) {
      return 'aprovado';
    }

    return 'pendente';
  }

  getClientAppointments(userId: number): Observable<Appointment[]> {
    return this.getAppointments({ userId });
  }
}
