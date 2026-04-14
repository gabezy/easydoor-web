import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { ClientAuthService } from '../../../core/auth/client-auth.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { BuildingsService } from '../../../core/services/buildings.service';

@Component({
  selector: 'app-client-note-create',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-note-create.component.html',
})
export class ClientNoteCreateComponent {
  id = input.required<string>();

  private readonly buildingsService = inject(BuildingsService);
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly clientAuth = inject(ClientAuthService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly message = signal('');
  protected readonly propertyId = computed(() => Number(this.id()));
  protected readonly property = toSignal(
    toObservable(this.propertyId).pipe(switchMap((id) => this.buildingsService.getPropertyById(id))),
    { initialValue: null },
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    time: ['', Validators.required],
    realEstateAgentId: [0, [Validators.required, Validators.min(1)]],
  });

  protected readonly payloadPreview = computed(() =>
    JSON.stringify(
      {
        time: this.form.getRawValue().time ? new Date(this.form.getRawValue().time).toISOString() : '',
        clientId: this.clientAuth.clientId() ?? 0,
        realEstateAgentId: Number(this.form.getRawValue().realEstateAgentId),
        buildingId: this.propertyId(),
      },
      null,
      2,
    ),
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const clientId = this.clientAuth.clientId();
    if (!clientId) {
      this.message.set('Sessao do cliente nao encontrada.');
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.message.set('');

    this.appointmentsService
      .createAppointment({
        time: this.formatAppointmentTime(value.time),
        clientId,
        realEstateAgentId: Number(value.realEstateAgentId),
        buildingId: this.propertyId(),
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.message.set('Apontamento registrado com sucesso.');
          void this.router.navigateByUrl('/cliente/apontamentos');
        },
        error: () => {
          this.submitting.set(false);
          this.message.set('Nao foi possivel registrar o apontamento.');
        },
      });
  }

  protected readonly hasImage = computed(() => !!this.property()?.image);

  private formatAppointmentTime(value: string): string {
    return value ? `${value.replace('T', ' ')}:00` : '';
  }
}
