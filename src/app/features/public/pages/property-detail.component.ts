import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { BuildingsService } from '../../../core/services/buildings.service';

@Component({
  selector: 'app-property-detail',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './property-detail.component.html',
})
export class PropertyDetailComponent {
  id = input.required<string>();

  private readonly buildingsService = inject(BuildingsService);
  private readonly appointmentsService = inject(AppointmentsService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly feedback = signal('');
  protected readonly propertyId = computed(() => Number(this.id()));
  protected readonly property = toSignal(
    toObservable(this.propertyId).pipe(switchMap((id) => this.buildingsService.getPropertyById(id))),
    { initialValue: null },
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    clientId: [0, [Validators.required, Validators.min(1)]],
    realEstateAgentId: [0, [Validators.required, Validators.min(1)]],
    time: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.feedback.set('');

    this.appointmentsService
      .createAppointment({
        buildingId: this.propertyId(),
        clientId: Number(value.clientId),
        realEstateAgentId: Number(value.realEstateAgentId),
        time: this.formatAppointmentTime(value.time),
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.feedback.set('Pedido enviado com sucesso. Nossa equipe vai confirmar os detalhes da visita.');
          void this.router.navigate(['/cadastro'], { queryParams: { agendamento: 'sucesso' } });
        },
        error: () => {
          this.submitting.set(false);
          this.feedback.set('Nao foi possivel concluir agora. Tente novamente em instantes.');
        },
      });
  }

  protected readonly hasImage = computed(() => !!this.property()?.image);

  private formatAppointmentTime(value: string): string {
    return value ? `${value.replace('T', ' ')}:00` : '';
  }
}
