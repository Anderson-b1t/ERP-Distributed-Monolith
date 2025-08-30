// app.routes.ts
import { Routes } from '@angular/router';
import { LayoutComponent } from '../app/shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent, // Layout como contenedor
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
      },
      {
        path: 'inventarios-bienes',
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
                redirectTo: 'tablaRegistrobien', //  ruta por defecto
                pathMatch: 'full',
              },
              {
                path: 'tablaRegistrobien', // aquí va la tabla que ahora está fija
                loadComponent: () =>
                  import('./features/inventarios-bienes/components/Tabla/tablaRegistrobien').then(
                    (m) => m.TablaRegistrobienComponent,
                  ),
              },
              {
                path: 'historial-bienes',
                loadComponent: () =>
                  import('./features/inventarios-bienes/pages/AreaBienes/historial-bienes/historial-bienes').then(
                    (m) => m.HistorialBienes,
                  ),
              },
            ],
          },
        ],
      },
    ],
  },
  {

    path: 'area-maquinaria',
    loadComponent: () =>
      import('./features/maquinarias-mantenimiento/pages/area-maquinaria/area-maquinaria').then(m => m.AreaMaquinaria),
     
        children: [
      {
        path: '',
        redirectTo: 'tablaMaquinaria',  // 👈 ruta por defecto
        pathMatch: 'full'
      },
      {
        path: 'tablaMaquinaria',
        loadComponent: () =>
          import('./features/maquinarias-mantenimiento/components/TablaMaquinaria/TablaMaquinaria').then(
            m => m.TablaMaquinaria
          ),
      },
      {
        path: 'ConsumoCombustible',
        loadComponent: () =>
          import('./features/maquinarias-mantenimiento/components/RpteConConbustible/TablaConConbustible').then(
            m => m.TablaConConbustible
          ),
      }
    ]



  },
  {
    path: '**',
    redirectTo: '', // fallback al home
  },
];
