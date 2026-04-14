import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BuildingsService } from '../../../core/services/buildings.service';
import { SectionTitleComponent } from '../../../shared/ui/section-title.component';

@Component({
  selector: 'app-property-list',
  imports: [FormsModule, RouterLink, SectionTitleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './property-list.component.html',
})
export class PropertyListComponent {
  private readonly buildingsService = inject(BuildingsService);

  protected readonly query = signal('');
  protected readonly stateFilter = signal('');
  private readonly properties = toSignal(this.buildingsService.getPublicProperties(), { initialValue: [] });

  protected readonly states = computed(() => [...new Set(this.properties().map((property) => property.state))].sort());
  protected readonly filteredProperties = computed(() => {
    const query = this.query().trim().toLowerCase();
    const state = this.stateFilter();

    return this.properties().filter((property) => {
      const matchesQuery = !query
        || [property.name, property.city, property.neighborhood].some((value) => value.toLowerCase().includes(query));
      const matchesState = !state || property.state === state;

      return matchesQuery && matchesState;
    });
  });
}
