import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { RealEstateAgentsService } from '../../../core/services/real-estate-agents.service';

@Component({
  selector: 'app-staff-agents',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-agents.component.html',
})
export class StaffAgentsComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly agentsService = inject(RealEstateAgentsService);
  private readonly reloadAgents = signal(0);

  protected readonly submitting = signal(false);
  protected readonly message = signal('');
  protected readonly agents = toSignal(
    toObservable(this.reloadAgents).pipe(
      startWith(0),
      switchMap(() => this.agentsService.getAgents()),
    ),
    { initialValue: [] },
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    cnpj: ['', Validators.required],
    creci: ['', Validators.required],
    phone: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    address: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    country: ['Brasil', Validators.required],
    zipCode: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.message.set('');

    this.agentsService
      .createAgent({
        name: value.name,
        cnpj: value.cnpj,
        creci: value.creci,
        phone: value.phone,
        username: value.username,
        email: value.email,
        password: value.password,
        address: {
          address: value.address,
          city: value.city,
          state: value.state,
          country: value.country,
          zipCode: value.zipCode,
        },
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.message.set('Corretor cadastrado com sucesso.');
          this.form.reset({
            name: '',
            cnpj: '',
            creci: '',
            phone: '',
            username: '',
            email: '',
            password: '',
            address: '',
            city: '',
            state: '',
            country: 'Brasil',
            zipCode: '',
          });
          this.reloadAgents.update((value) => value + 1);
        },
        error: () => {
          this.submitting.set(false);
          this.message.set('Nao foi possivel cadastrar o corretor agora.');
        },
      });
  }
}
