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
            path: 'areaB ienes',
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
    path: '**',
    redirectTo: '', // si no existe ruta, redirige al home
  },
];
