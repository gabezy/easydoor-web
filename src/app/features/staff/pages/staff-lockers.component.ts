import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { LockersService } from '../../../core/services/lockers.service';

@Component({
  selector: 'app-staff-lockers',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-lockers.component.html',
})
export class StaffLockersComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly lockersService = inject(LockersService);
  private readonly reloadLockers = signal(0);

  protected readonly submitting = signal(false);
  protected readonly message = signal('');
  protected readonly lockers = toSignal(
    toObservable(this.reloadLockers).pipe(
      startWith(0),
      switchMap(() => this.lockersService.getLockers()),
    ),
    { initialValue: [] },
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    serialNumber: ['', Validators.required],
    latitude: [0, Validators.required],
    longitude: [0, Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.message.set('');

    this.lockersService
      .createLocker({
        name: value.name,
        serialNumber: value.serialNumber,
        coordinates: {
          latitude: Number(value.latitude),
          longitude: Number(value.longitude),
        },
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.message.set('Locker cadastrado com sucesso.');
          this.form.reset({
            name: '',
            serialNumber: '',
            latitude: 0,
            longitude: 0,
          });
          this.reloadLockers.update((value) => value + 1);
        },
        error: () => {
          this.submitting.set(false);
          this.message.set('Nao foi possivel cadastrar o locker agora.');
        },
      });
  }
}
