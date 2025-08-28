import { Routes } from '@angular/router';
import LayoutComponent from './components/layout/layout.component';

export const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',  // 👈 redirige al dashboard por defecto
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then(m => m.Dashboard),
      },
    ],
  },
 {
  path: 'areaBienes',
  loadComponent: () =>
    import('./pages/AreaBienes/areaBienes').then(m => m.AreaBines),
  children: [
    {
      path: '',
      redirectTo: 'tablaRegistrobien',  // 👈 ruta por defecto
      pathMatch: 'full'
    },
    {
      path: 'tablaRegistrobien',   // 👈 aquí va la tabla que ahora está fija
      loadComponent: () =>
        import('./pages/AreaBienes/Tabla/tablaRegistrobien').then(m => m.TablaRegistrobienComponent),
    },
    {
      path: 'historial-bienes',
      loadComponent: () =>
        import('./pages/AreaBienes/historial-bienes/historial-bienes').then(
          m => m.HistorialBienes
        ),
    }
  ],
},

  {
    path: 'area-maquinaria',
    loadComponent: () =>
      import('./pages/area-maquinaria/area-maquinaria').then(
        m => m.AreaMaquinaria
      ),
     
  },
   {
    path: 'area-campamento',
    loadComponent: () =>
      import('./pages/area-campamento/area-campamento').then(
        m => m.AreaCampamento
      ),
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
