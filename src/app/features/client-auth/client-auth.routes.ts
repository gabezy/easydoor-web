import { Routes } from '@angular/router';

export const clientAuthRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./client-login.component').then((m) => m.ClientLoginComponent),
  },
];
