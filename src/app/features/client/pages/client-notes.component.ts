import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import { ClientAuthService } from '../../../core/auth/client-auth.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { StatusPillComponent } from '../../../shared/ui/status-pill.component';

@Component({
  selector: 'app-client-notes',
  imports: [DatePipe, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-notes.component.html',
})
export class ClientNotesComponent {
  private readonly clientAuth = inject(ClientAuthService);
  private readonly appointmentsService = inject(AppointmentsService);

  protected readonly clientId = computed(() => this.clientAuth.clientId() ?? 0);
  protected readonly appointments = toSignal(
    toObservable(this.clientId).pipe(
      switchMap((clientId) => (clientId ? this.appointmentsService.getClientAppointments(clientId) : of([]))),
    ),
    { initialValue: [] },
  );
  protected readonly status = (appointment: Parameters<AppointmentsService['deriveStatus']>[0]) =>
    this.appointmentsService.deriveStatus(appointment);
}
