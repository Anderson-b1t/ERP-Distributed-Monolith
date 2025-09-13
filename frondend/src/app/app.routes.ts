import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/components/layout/layout.component';
import { RoleGuard } from './core/guards/RoleGuard ';

export const routes: Routes = [
  {
    path: 'Aut',
    loadComponent: () => import('./features/Aut/pages/login/login').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [RoleGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },

      // 👨‍💼 Solo ADMIN
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard').then((m) => m.Dashboard),
        canActivate: [RoleGuard],
        data: { roles: ['Administrador'] },
      },

      // 👷‍♂️ Solo Almacenero (exclusivo)
      {
        path: 'dashboardAreaBienes',
        loadComponent: () =>
          import(
            './features/inventarios-bienes/pages/dashboardAreaBienes/dashboardAreaBienes'
          ).then((m) => m.DashboardAreaBienes),
        canActivate: [RoleGuard],
        data: { roles: ['Almacenero'] }, // 👈 Admin NO puede
      },

      // ✅ Compartido por Admin y Almacenero
      {
        path: 'inventarios-bienes',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador', 'Almacenero'] },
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
                path: 'requerimientos',
                loadComponent: () =>
                  import('./features/inventarios-bienes/pages/AreaBienes/requerimientos/requerimientos').then(
                    (m) => m.Requerimientos,
                  ),
              },
              {
                path: 'historial-bienes',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/pages/AreaBienes/historial-bienes/HistorialBienes'
                  ).then((m) => m.HistorialBienes),
                canActivate: [RoleGuard],
                data: { roles: ['Administrador'] },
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

      // ✅ Compartido por Admin y Almacenero
      {
        path: 'area-maquinaria',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador', 'Almacenero'] },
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
            path: 'tablaCombustible',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/TablaCombustible/TablaCombustible'
              ).then((m) => m.TablaCombustible),
          },{
            path: 'tablaRepuestoInsumo',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/TablaRepuestoInsumo/TablaRepuestoInsumo'
              ).then((m) => m.TablaRepuestoInsumo),
          },
        ],
      },
      /*
      // ✅ Solo ADMIN
      {
        path: 'area-campamento',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador'] },
        loadComponent: () => import('./features/area-campamento/pages/area-campamento')
          .then(m => m.AreaCampamento),
      },

      {
        path: 'areaAdministracion',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador'] },
        loadComponent: () => import('./features/administracion/pages/areaAdministracion')
          .then(m => m.AreaAdministracion),
      },

      {
        path: 'areaForestal',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador'] },
        loadComponent: () => import('./features/area-forestal/pages/areaForestal')
          .then(m => m.AreaForestal),
      },

      {
        path: 'reportes',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador'] },
        loadComponent: () => import('./features/reportes/pages/reportes')
          .then(m => m.Reportes),
      },
      */
    ],
  },

  // Fallback
  {
    path: '**',
    redirectTo: 'Aut',
  },
];
