import { Routes } from '@angular/router';
import { LayoutComponent } from '../app/shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent, // Layout como contenedor
    children: [
      {
        path: '',
        redirectTo: 'dashboard', // 👈 Página inicial
        pathMatch: 'full'
      },
      {
        path: 'inventarios-bienes',
        loadChildren: () =>
          import('./features/inventarios-bienes/pages/AreaBienes/areaBienes').then(
            (m) => m.AreaBines
          )
      },
      
    ]
  },
  {
    path: '**',
    redirectTo: '' // si no existe ruta, redirige al home
  }
];
