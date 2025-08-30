import { Routes } from '@angular/router';
import { LayoutComponent } from '../app/shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent, // Layout como contenedor
    children: [
      {
        path: '',
        redirectTo: 'dashboard', //   Página inicial tambien MS PERO SOLO PARA REPORTES Y DATOS PRECISOS 
        pathMatch: 'full',
      },
      {
        path: 'inventarios-bienes', // referencia al MS
        children: [
          {
            path: 'areaBienes',
            loadComponent: () =>
              import('./features/inventarios-bienes/pages/AreaBienes/areaBienes').then(
                (m) => m.AreaBines,
              ),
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
    redirectTo: '', // si no existe ruta, redirige al home
  },
];
