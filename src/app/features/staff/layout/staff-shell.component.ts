import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-staff-shell',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-shell.component.html',
})
export class StaffShellComponent {
  private readonly auth = inject(AuthService);

  protected readonly displayName = this.auth.displayName;
  protected readonly canManageUsers = computed(() => this.auth.canManageUsers());
  protected readonly canManageLockers = computed(() => this.auth.canManageLockers());
  protected readonly canManageAgents = computed(() => this.auth.canManageAgents());
  protected readonly rolesLabel = computed(() => this.auth.roles().join(', ') || 'sem papel');

  logout(): void {
    this.auth.logout().subscribe();
  }
}
