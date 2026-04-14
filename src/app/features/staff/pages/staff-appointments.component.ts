import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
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

  protected readonly statusFilter = signal('');
  protected readonly appointments = toSignal(this.appointmentsService.getAppointments(), { initialValue: [] });
  protected readonly filteredAppointments = computed(() => {
    const status = this.statusFilter();
    return this.appointments().filter((appointment) => !status || this.appointmentsService.deriveStatus(appointment) === status);
  });

  protected readonly appointmentStatus = (appointment: Appointment) => this.appointmentsService.deriveStatus(appointment);
  protected readonly canOperate = (appointment: Appointment) => {
    if (this.auth.hasRole('ADMIN')) {
      return true;
    }

    if (this.auth.hasRole('CORRETOR')) {
      return appointment.realEstateAgent?.user?.username === this.auth.displayName();
    }

    return false;
  };
}
