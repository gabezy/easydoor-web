import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { BuildingsService } from '../../../core/services/buildings.service';
import { AuthService } from '../../../core/auth/auth.service';
import { StatusPillComponent } from '../../../shared/ui/status-pill.component';

@Component({
  selector: 'app-staff-dashboard',
  imports: [StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-dashboard.component.html',
})
export class StaffDashboardComponent {
  protected readonly auth = inject(AuthService);
  private readonly buildingsService = inject(BuildingsService);
  private readonly appointmentsService = inject(AppointmentsService);

  protected readonly buildings = toSignal(this.buildingsService.getManageableBuildings(), { initialValue: [] });
  protected readonly appointments = toSignal(this.appointmentsService.getAppointments(), { initialValue: [] });
  protected readonly pendingCount = computed(() => this.appointments().filter((appointment) => this.appointmentsService.deriveStatus(appointment) === 'pendente').length);

  protected readonly appointmentStatus = (appointment: Parameters<AppointmentsService['deriveStatus']>[0]) =>
    this.appointmentsService.deriveStatus(appointment);
}
