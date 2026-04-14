import { Routes } from '@angular/router';
import { PublicShellComponent } from './layout/public-shell.component';

export const publicRoutes: Routes = [
  {
    path: '',
    component: PublicShellComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/public-home.component').then((m) => m.PublicHomeComponent),
      },
      {
        path: 'imoveis',
        loadComponent: () => import('./pages/property-list.component').then((m) => m.PropertyListComponent),
      },
      {
        path: 'imoveis/:id',
        loadComponent: () => import('./pages/property-detail.component').then((m) => m.PropertyDetailComponent),
      },
      {
        path: 'cadastro',
        loadComponent: () => import('./pages/public-register.component').then((m) => m.PublicRegisterComponent),
      },
    ],
  },
];
