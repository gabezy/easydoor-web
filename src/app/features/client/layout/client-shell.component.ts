import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ClientAuthService } from '../../../core/auth/client-auth.service';

@Component({
  selector: 'app-client-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './client-shell.component.html',
  styles: `
    .activate {
      color: wheat;
    }
  `,
})
export class ClientShellComponent {
  private readonly auth = inject(ClientAuthService);

  protected readonly displayName = computed(() => this.auth.displayName());

  logout(): void {
    this.auth.logout().subscribe();
  }
}
