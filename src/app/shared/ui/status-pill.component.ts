import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppointmentStatus } from '../../core/api/api-types';

@Component({
  selector: 'app-status-pill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
  },
  templateUrl: './status-pill.component.html',
})
export class StatusPillComponent {
  status = input<AppointmentStatus>('pendente');

  protected readonly label = computed(() => this.status());
  protected readonly classes = computed(() => {
    const base = 'inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]';
    switch (this.status()) {
      case 'aprovado':
        return `${base} bg-emerald-100 text-emerald-700`;
      case 'reprovado':
        return `${base} bg-rose-100 text-rose-700`;
      case 'finalizado':
        return `${base} bg-slate-200 text-slate-700`;
      default:
        return `${base} bg-amber-100 text-amber-700`;
    }
  });
}
