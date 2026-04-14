import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { of, startWith, switchMap } from 'rxjs';
import { BuildingsService } from '../../../core/services/buildings.service';

@Component({
  selector: 'app-staff-properties',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-properties.component.html',
})
export class StaffPropertiesComponent {
  private readonly buildingsService = inject(BuildingsService);
  private readonly formBuilder = inject(FormBuilder);

  private readonly reloadBuildings = signal(0);
  protected readonly buildings = toSignal(
    toObservable(this.reloadBuildings).pipe(
      startWith(0),
      switchMap(() => this.buildingsService.getManageableBuildings()),
    ),
    { initialValue: [] },
  );
  protected readonly submitting = signal(false);
  protected readonly message = signal('');

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    area: [0, [Validators.required, Validators.min(1)]],
    lockerId: [0, [Validators.required, Validators.min(1)]],
    city: ['', Validators.required],
    state: ['', Validators.required],
    address: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.message.set('');

    const request = {
      name: value.name,
      description: value.description,
      area: Number(value.area),
      lockerId: Number(value.lockerId),
      coordinates: { latitude: -23.56, longitude: -46.64 },
      address: {
        address: value.address,
        city: value.city,
        state: value.state,
        country: 'Brasil',
        zipCode: '01000-000',
      },
    };
    this.buildingsService.createBuilding(request).subscribe({
      next: () => {
        this.submitting.set(false);
        this.message.set('Imovel cadastrado com sucesso.');
        this.form.reset({
          name: '',
          description: '',
          area: 0,
          lockerId: 0,
          city: '',
          state: '',
          address: '',
        });
        this.reloadBuildings.update((value) => value + 1);
      },
      error: () => {
        this.submitting.set(false);
        this.message.set('Nao foi possivel salvar o imovel agora.');
      },
    });
  }
}
