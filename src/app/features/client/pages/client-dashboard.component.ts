import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BuildingsService } from '../../../core/services/buildings.service';

@Component({
  selector: 'app-client-dashboard',
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-dashboard.component.html',
})
export class ClientDashboardComponent {
  private readonly buildingsService = inject(BuildingsService);

  protected readonly query = signal('');
  private readonly properties = toSignal(this.buildingsService.getPublicProperties(), { initialValue: [] });
  protected readonly filteredProperties = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.properties().filter((property) => {
      if (!query) {
        return true;
      }

      return [property.name, property.city, property.neighborhood].some((value) => value.toLowerCase().includes(query));
    });
  });
}
