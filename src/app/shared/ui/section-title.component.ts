import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-section-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-title.component.html',
})
export class SectionTitleComponent {
  eyebrow = input('EasyDoor');
  title = input.required<string>();
  description = input('');
}
