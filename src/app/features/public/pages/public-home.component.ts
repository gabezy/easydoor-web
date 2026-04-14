import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BuildingsService } from '../../../core/services/buildings.service';
import { SectionTitleComponent } from '../../../shared/ui/section-title.component';

@Component({
  selector: 'app-public-home',
  imports: [RouterLink, SectionTitleComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-home.component.html',
})
export class PublicHomeComponent {
  private readonly buildingsService = inject(BuildingsService);

  protected readonly featuredProperties = toSignal(this.buildingsService.getFeaturedProperties(), { initialValue: [] });
}
