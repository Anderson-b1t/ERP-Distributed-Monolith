// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { LayoutComponent } from '../app/shared/components/layout/layout.component';
import { RoleGuard } from './core/guards/RoleGuard ';

export const routes: Routes = [
  {
    path: 'Aut',
    loadComponent: () => import('./features/Aut/pages/login/login').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: LayoutComponent, // Layout como contenedor principal
    canActivate: [RoleGuard], // protege todas las rutas hijas
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard').then((m) => m.Dashboard),
        data: { roles: ['Trabajador', 'Supervisor', 'Administrador'] },
      },
      {
        path: 'inventarios-bienes',
        canActivate: [RoleGuard],
        data: { roles: ['Trabajador'] }, // Admin entra igual por el guard
        children: [
          {
            path: 'areaBienes',
            loadComponent: () =>
              import('./features/inventarios-bienes/pages/AreaBienes/areaBienes').then(
                (m) => m.AreaBines,
              ),
            children: [
              {
                path: '',
                redirectTo: 'tablaRegistrobien',
                pathMatch: 'full',
              },
              {
                path: 'tablaRegistrobien',
                loadComponent: () =>
                  import('./features/inventarios-bienes/components/Tabla/tablaRegistrobien').then(
                    (m) => m.TablaRegistrobienComponent,
                  ),
              },
              {
                path: 'historial-bienes',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/pages/AreaBienes/historial-bienes/historial-bienes'
                  ).then((m) => m.HistorialBienes),
              },
              {
                path: 'Categorias',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/pages/AreaBienes/Categorias/categorias'
                  ).then((m) => m.Categorias),
              },
            ],
          },
        ],
      },
      {
        path: 'area-maquinaria',
        canActivate: [RoleGuard],
        data: { roles: ['Supervisor'] }, // Admin entra igual
        loadComponent: () =>
          import('./features/maquinarias-mantenimiento/pages/area-maquinaria/area-maquinaria').then(
            (m) => m.AreaMaquinaria,
          ),
        children: [
          {
            path: '',
            redirectTo: 'tablaMaquinaria',
            pathMatch: 'full',
          },
          {
            path: 'tablaMaquinaria',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/TablaMaquinaria/TablaMaquinaria'
              ).then((m) => m.TablaMaquinaria),
          },
          {
            path: 'ConsumoCombustible',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/RpteConConbustible/TablaConConbustible'
              ).then((m) => m.TablaConConbustible),
          },
        ],
      },
    ],
  },

  {
    path: '**',
    redirectTo: 'Aut', //  corrige fallback al login real
  },
];
