import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AppointmentsService } from '../../../core/services/appointments.service';
import { BuildingsService } from '../../../core/services/buildings.service';
import { RealEstateAgentsService } from '../../../core/services/real-estate-agents.service';
import { SelectFieldComponent } from '../../../shared/ui/select-field.component';
import { ClientAuthService } from '../../../core/auth/client-auth.service';

@Component({
  selector: 'app-property-detail',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './property-detail.component.html',
})
export class PropertyDetailComponent {
  id = input.required<string>();

  private readonly buildingsService = inject(BuildingsService);

  protected readonly submitting = signal(false);
  protected readonly propertyId = computed(() => Number(this.id()));
  protected readonly property = toSignal(
    toObservable(this.propertyId).pipe(
      switchMap((id) => this.buildingsService.getPropertyById(id)),
    ),
    { initialValue: null },
  );
  protected readonly hasImage = computed(() => !!this.property()?.image);
}
