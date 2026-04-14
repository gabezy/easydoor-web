import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./staff-login.component').then((m) => m.StaffLoginComponent),
  },
];
