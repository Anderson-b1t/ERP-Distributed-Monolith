import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/components/layout/layout.component';
import { RoleGuard } from './core/guards/RoleGuard';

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
      // 👷‍♂️ Solo RRH (exclusivo)
      // {
      //   path: 'dashboard-rec-hum',
      //   loadComponent: () =>
      //     import('./features/recursos-humanos/pages/Dashboard-rec-hum/dashboard-rec-hum').then(
      //       (m) => m.DashboardRecHum,
      //     ),
      //   canActivate: [RoleGuard],
      //   data: { roles: ['RH'] }, // 👈 Admin NO puede
      // },

      // 👷‍♂️ Solo RRH (exclusivo)
      {
        path: 'dasboardCampamentos',
        loadComponent: () =>
          import('./features/Campamentos/pages/DasboardCampamentos/dasboardCampamentos').then(
            (m) => m.DashboardAreaBienes,
          ),
        canActivate: [RoleGuard],
        data: { roles: ['AlmaceneroCampamento'] }, // 👈 Admin NO puede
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
                  import(
                    './features/inventarios-bienes/components/Tabla/tablaListadoBienes/tablaRegistrobien'
                  ).then((m) => m.TablaRegistrobienComponent),
              },
              
               {
                path: 'cotizacionbien',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/pages/AreaBienes/Cotizacionbien/cotizacionbien'
                  ).then((m) => m.CotizacionBien),
              },
                  {
                path: 'nueva-cotizacion',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/pages/AreaBienes/Cotizacionbien/nueva-cotizacion/nueva-cotizacion'
                  ).then((m) => m.NuevaCotizacion),
              },


             
              {
                path: 'tablaListadoAsignaciones',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/components/Tabla/TablaListadoAsignaciones/tablaListadoAsignaciones'
                  ).then((m) => m.TablaListadoAsignaciones),
              },
              {
                path: 'tablaListadoCampametos',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/components/Tabla/TablaListadoCampametos/tablaListadoCampametos'
                  ).then((m) => m.TablaListadoCampametos),
              },
              {
                path: 'requerimientos',
                loadComponent: () =>
                  import(
                    './features/inventarios-bienes/pages/AreaBienes/requerimientos/requerimientos'
                  ).then((m) => m.Requerimientos),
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
        data: { roles: ['Administrador', 'Almacenero','AlmaceneroCampamento'] },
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
          },
          {
            path: 'tablaRepuestoInsumo',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/TablaRepuestoInsumo/TablaRepuestoInsumo'
              ).then((m) => m.TablaRepuestoInsumo),
          }, {
            path: 'tablaMantenimiento',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/TablaMantenimiento/TablaMantenimiento'
              ).then((m) => m.TablaMantenimiento),
          },{
            path: 'reporteConsCombustible',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/ReporteConsCombustible/ReporteConsCombustible'
              ).then((m) => m.ReporteConsCombustible),
          },{
            path: 'reporteAsignacionMaquina',
            loadComponent: () =>
              import(
                './features/maquinarias-mantenimiento/components/ReporteAsignacionMaquinas/RepoAsignacionMaquina'
              ).then((m) => m.ReporteAsigMaquina),
          },
        ],
      },

      ///Area RH
      {
        path: 'recursos-humanos',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador', 'RH'] },
        children: [
          {
            path: 'personal',
            loadComponent: () =>
              import('./features/recursos-humanos/pages/Personal/personal').then(
                (m) => m.RegistroPersonal,
              ),
            children: [
              {
                path: '',
                redirectTo: 'TablaRegistroPersonal',
                pathMatch: 'full',
              },
              {
                path: 'TablaRegistroPersonal',
                loadComponent: () =>
                  import('./features/recursos-humanos/components/Tabla/TablaRegistroPersonal').then(
                    (m) => m.TablaPersonalComponent,
                  ),
              },
              {
                path: 'configurarPersonal',
                loadComponent: () =>
                  import(
                    './features/recursos-humanos/pages/Personal/ConfigurarPersonal/configurarPersonal'
                  ).then((m) => m.ConfigurarPersonal),
              },
              {
                path: 'sedes-areas',
                loadComponent: () =>
                  import('./features/recursos-humanos/pages/Personal/sedes-areas/sedes-areas').then(
                    (m) => m.SedesAreas,
                  ),
              },
            ],
          },
        ],
      },

      ///////Area Campamento
      {
        path: 'AreaCampamenos',
        canActivate: [RoleGuard],
        data: { roles: ['Administrador', 'AlmaceneroCampamento'] }, // Ambos roles pueden acceder al "padre"
        children: [
          {
            // 🔹 Solo Administrador
            path: 'areaCampamenosVistaAdmin',
            canActivate: [RoleGuard],
            data: { roles: ['Administrador'] }, // Se asegura de que solo admin acceda
            loadComponent: () =>
              import(
                './features/Campamentos/pages/AreaCampamenos/AreaCampamentoVistaAdmin/areaCampamenosVistaAdmin'
              ).then((m) => m.AreaCampamenosVistaAdminComponent),
            children: [
              { path: '', redirectTo: 'tablaCampamentoAdmin', pathMatch: 'full' },
              {
                path: 'tablaCampamentoAdmin',
                loadComponent: () =>
                  import(
                    './features/Campamentos/components/Tablas/TablasCampamentoAdmin/tablaCampamentoAdmin'
                  ).then((m) => m.TablaCampamentoAdminComponet),
              },
            ],
          },
          {
            // 🔹 Solo AlmaceneroCampamento
            path: 'areaCampamenosVsitaAlmac',
            canActivate: [RoleGuard],
            data: { roles: ['AlmaceneroCampamento'] },
            loadComponent: () =>
              import(
                './features/Campamentos/pages/AreaCampamenos/AreaCamVistaAlmaceneroCam/areaCampamenosVsitaAlmac'
              ).then((m) => m.AreaCampamenosVistaAlmaceneroComponent),
            children: [
              { path: '', redirectTo: 'tablaCampamentoBienes', pathMatch: 'full' },
              {
                path: 'tablaCampamentoBienes',
                loadComponent: () =>
                  import(
                    './features/Campamentos/components/Tablas/TablaCampamentoBienes/tablaCampamentoBienes'
                  ).then((m) => m.TablaCampamentoBienesComponent),
              },

              {
                path: 'tablaCampamentoBienesRecepcion',
                loadComponent: () =>
                  import(
                    './features/Campamentos/components/Tablas/TablaCampamentoBienesRecepcion/tablaCampamentoBienesRecepcion'
                  ).then((m) => m.TablaCampamentoBienesRecepcionCompont),
              },
                {
                path: 'tabla-merma',
                loadComponent: () =>
                  import(
                    './features/Campamentos/components/Tablas/tabla-merma/tabla-merma'
                  ).then((m) => m.TablaMerma),
              },
                {
                path: 'tablaAsignacionesCampaBienes',
                loadComponent: () =>
                  import(
                    './features/Campamentos/components/Tablas/TablaAsignacionesCampaBienes/tablaAsignacionesCampaBienes'
                  ).then((m) => m.TablaAsignacionesCampaBienes),
              },
            ],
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
