import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { startWith, switchMap } from 'rxjs';
import { Appointment } from '../../../core/api/api-types';
import { AuthService } from '../../../core/auth/auth.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { StatusPillComponent } from '../../../shared/ui/status-pill.component';

@Component({
  selector: 'app-staff-appointments',
  imports: [DatePipe, FormsModule, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-appointments.component.html',
})
export class StaffAppointmentsComponent {
  private readonly auth = inject(AuthService);
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly reloadAppointments = signal(0);

  protected readonly statusFilter = signal('');
  protected readonly message = signal('');
  protected readonly appointments = toSignal(
    toObservable(this.reloadAppointments).pipe(
      startWith(0),
      switchMap(() => this.appointmentsService.getAppointments()),
    ),
    { initialValue: [] },
  );
  protected readonly filteredAppointments = computed(() => {
    const status = this.statusFilter();
    return this.appointments().filter((appointment) => !status || this.appointmentsService.deriveStatus(appointment) === status);
  });

  protected readonly appointmentStatus = (appointment: Appointment) => this.appointmentsService.deriveStatus(appointment);
  protected readonly canOperate = (appointment: Appointment) => {
    return this.auth.canApproveAppointments() && this.appointmentStatus(appointment) === 'pendente';
  };

  applyAction(appointmentId: number, action: 'approve' | 'reject'): void {
    const approvedUserId = this.auth.userId();
    if (!approvedUserId) {
      this.message.set('Usuario autenticado sem identificador disponivel.');
      return;
    }

    this.message.set('');
    this.appointmentsService.applyStatusAction(appointmentId, action, approvedUserId).subscribe({
      next: (appointment) => {
        if (!appointment) {
          this.message.set('Nao foi possivel atualizar o agendamento.');
          return;
        }

        this.reloadAppointments.update((value) => value + 1);
      },
      error: () => {
        this.message.set('Nao foi possivel atualizar o agendamento.');
      },
    });
  }
}
