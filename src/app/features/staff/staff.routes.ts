import { Routes } from '@angular/router';
import { authGuard } from '../../core/auth/auth.guard';
import { staffRoleGuard } from '../../core/auth/staff-role.guard';
import { StaffShellComponent } from './layout/staff-shell.component';

export const staffRoutes: Routes = [
  {
    path: '',
    component: StaffShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/staff-dashboard.component').then((m) => m.StaffDashboardComponent),
      },
      {
        path: 'imoveis',
        loadComponent: () => import('./pages/staff-properties.component').then((m) => m.StaffPropertiesComponent),
      },
      {
        path: 'agendamentos',
        loadComponent: () => import('./pages/staff-appointments.component').then((m) => m.StaffAppointmentsComponent),
      },
      {
        path: 'corretores',
        canActivate: [staffRoleGuard(['ADMIN'])],
        loadComponent: () => import('./pages/staff-agents.component').then((m) => m.StaffAgentsComponent),
      },
      {
        path: 'lockers',
        canActivate: [staffRoleGuard(['ADMIN'])],
        loadComponent: () => import('./pages/staff-lockers.component').then((m) => m.StaffLockersComponent),
      },
      {
        path: 'usuarios',
        canActivate: [staffRoleGuard(['ADMIN'])],
        loadComponent: () => import('./pages/staff-users.component').then((m) => m.StaffUsersComponent),
      },
    ],
  },
];
