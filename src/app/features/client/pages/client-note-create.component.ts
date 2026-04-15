import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { ClientAuthService } from '../../../core/auth/client-auth.service';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { BuildingsService } from '../../../core/services/buildings.service';
import { RealEstateAgentsService } from '../../../core/services/real-estate-agents.service';
import { SelectFieldComponent } from '../../../shared/ui/select-field.component';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-client-note-create',
  imports: [ReactiveFormsModule, SelectFieldComponent, JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-note-create.component.html',
})
export class ClientNoteCreateComponent {
  id = input.required<string>();

  private readonly buildingsService = inject(BuildingsService);
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly clientAuth = inject(ClientAuthService);
  private readonly agentsService = inject(RealEstateAgentsService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly message = signal('');
  protected readonly propertyId = computed(() => Number(this.id()));
  protected readonly property = toSignal(
    toObservable(this.propertyId).pipe(
      switchMap((id) => this.buildingsService.getPropertyById(id)),
    ),
    { initialValue: null },
  );
  protected readonly agents = toSignal(this.agentsService.getAgents(), { initialValue: [] });
  protected readonly agentOptions = computed(() =>
    this.agents().map((agent) => ({
      value: agent.id ?? 0,
      label: agent.name ?? agent.username ?? agent.email ?? `Corretor ${agent.id ?? ''}`,
    })),
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    time: ['', Validators.required],
    realEstateAgentId: [0, [Validators.required, Validators.min(1)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const clientId = this.clientAuth.userId();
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
        userId: clientId,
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
