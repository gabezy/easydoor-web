import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientAuthService } from '../../../core/auth/client-auth.service';

@Component({
  selector: 'app-public-register',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-register.component.html',
})
export class PublicRegisterComponent {
  private readonly auth = inject(ClientAuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly submitting = signal(false);
  protected readonly message = signal('');
  protected readonly showAppointmentHint = signal(this.route.snapshot.queryParamMap.get('agendamento') === 'sucesso');

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    cpf: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.message.set('');

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.message.set('Cadastro realizado com sucesso. Redirecionando para a area do cliente.');
        void this.router.navigateByUrl('/cliente');
      },
      error: () => {
        this.submitting.set(false);
        this.message.set('Nao foi possivel concluir o cadastro agora. Verifique os dados e tente novamente.');
      },
    });
  }
}
