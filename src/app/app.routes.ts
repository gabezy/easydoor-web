import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./features/public/public.routes').then((m) => m.publicRoutes),
  },
  {
    path: 'staff/login',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: 'cliente/login',
    loadChildren: () => import('./features/client-auth/client-auth.routes').then((m) => m.clientAuthRoutes),
  },
  {
    path: 'cliente',
    loadChildren: () => import('./features/client/client.routes').then((m) => m.clientRoutes),
  },
  {
    path: 'staff',
    loadChildren: () => import('./features/staff/staff.routes').then((m) => m.staffRoutes),
  },
  {
    path: '**',
    loadComponent: () => import('./shared/ui/not-found.component').then((m) => m.NotFoundComponent),
  },
];
