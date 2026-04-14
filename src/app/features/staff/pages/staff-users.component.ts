import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { startWith, switchMap } from 'rxjs';
import { RolesService } from '../../../core/services/roles.service';
import { UsersService } from '../../../core/services/users.service';

@Component({
  selector: 'app-staff-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './staff-users.component.html',
})
export class StaffUsersComponent {
  private readonly usersService = inject(UsersService);
  private readonly rolesService = inject(RolesService);
  private readonly reloadUsers = signal(0);

  protected readonly users = toSignal(
    toObservable(this.reloadUsers).pipe(
      startWith(0),
      switchMap(() => this.usersService.getUsers()),
    ),
    { initialValue: [] },
  );
  protected readonly roles = toSignal(this.rolesService.getRoles(), { initialValue: [] });
  protected readonly availableRoles = computed(() => this.roles().filter((role) => !!role.name));
  protected readonly message = signal('');

  hasRole(roles: string[], role: string): boolean {
    return roles.includes(role);
  }

  toggleRole(userId: number, roleName: string): void {
    const user = this.users().find((item) => item.id === userId);
    const shouldHaveRole = !(user?.roleNames ?? []).includes(roleName);
    this.message.set('');
    this.usersService.toggleRole(userId, roleName, shouldHaveRole).subscribe({
      next: () => {
        this.reloadUsers.update((value) => value + 1);
      },
      error: () => {
        this.message.set('Nao foi possivel atualizar as roles do usuario.');
      },
    });
  }
}
