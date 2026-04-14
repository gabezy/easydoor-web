import { Routes } from '@angular/router';
import { clientGuard } from '../../core/auth/client.guard';
import { ClientShellComponent } from './layout/client-shell.component';

export const clientRoutes: Routes = [
  {
    path: '',
    component: ClientShellComponent,
    canActivate: [clientGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/client-dashboard.component').then((m) => m.ClientDashboardComponent),
      },
      {
        path: 'imoveis/:id/apontamento',
        loadComponent: () => import('./pages/client-note-create.component').then((m) => m.ClientNoteCreateComponent),
      },
      {
        path: 'apontamentos',
        loadComponent: () => import('./pages/client-notes.component').then((m) => m.ClientNotesComponent),
      },
    ],
  },
];
