import { Routes } from '@angular/router';
import { cambiosSinGuardarGuard } from './compartido/cambios-sin-guardar.guard';
import { NoEncontrado } from './compartido/no-encontrado';
import { SinPermiso } from './compartido/sin-permiso';
import { Panel } from './disposicion/panel';
import { autenticadoGuard, invitadoGuard, permisoGuard } from './sesion/guardias';

export const routes: Routes = [
  {
    path: 'entrar',
    title: 'Iniciar sesión · GoCoffee',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./sesion/entrar/entrar').then((m) => m.Entrar),
  },
  {
    path: '',
    component: Panel,
    canActivate: [autenticadoGuard],
    children: [
      { path: '', redirectTo: 'tablero', pathMatch: 'full' },
      {
        path: 'tablero',
        title: 'Tablero · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'tablero' },
        loadComponent: () => import('./tablero/tablero').then((m) => m.Tablero),
      },
      {
        path: 'planes',
        canActivate: [permisoGuard],
        data: { modulo: 'planes' },
        children: [
          {
            path: '',
            title: 'Planes · GoCoffee',
            loadComponent: () => import('./planes/listado/planes-listado').then((m) => m.PlanesListado),
          },
          {
            path: 'nuevo',
            title: 'Nuevo plan · GoCoffee',
            canDeactivate: [cambiosSinGuardarGuard],
            loadComponent: () => import('./planes/formulario/plan-formulario').then((m) => m.PlanFormulario),
          },
          {
            path: ':id',
            title: 'Detalle del plan · GoCoffee',
            loadComponent: () => import('./planes/detalle/plan-detalle').then((m) => m.PlanDetalle),
          },
          {
            path: ':id/editar',
            title: 'Editar plan · GoCoffee',
            canDeactivate: [cambiosSinGuardarGuard],
            loadComponent: () => import('./planes/formulario/plan-formulario').then((m) => m.PlanFormulario),
          },
        ],
      },
      {
        path: 'suscripciones',
        canActivate: [permisoGuard],
        data: { modulo: 'suscripciones' },
        children: [
          {
            path: '',
            title: 'Suscripciones · GoCoffee',
            loadComponent: () =>
              import('./suscripciones/listado/suscripciones-listado').then((m) => m.SuscripcionesListado),
          },
          {
            path: ':id',
            title: 'Detalle de suscripción · GoCoffee',
            loadComponent: () =>
              import('./suscripciones/detalle/suscripcion-detalle').then((m) => m.SuscripcionDetalle),
          },
        ],
      },
      {
        path: 'entregas',
        title: 'Entregas y armado · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'entregas' },
        loadComponent: () => import('./entregas/entregas').then((m) => m.Entregas),
      },
      {
        path: 'cobros',
        title: 'Cobros · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'cobros' },
        loadComponent: () => import('./cobros/cobros').then((m) => m.Cobros),
      },
      {
        path: 'cambios-plan',
        title: 'Cambios de plan · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'cambiosPlan' },
        loadComponent: () => import('./cambios-plan/cambios-plan').then((m) => m.CambiosPlan),
      },
      { path: 'sin-permiso', title: 'Sin acceso · GoCoffee', component: SinPermiso },
      { path: '**', title: 'No encontrado · GoCoffee', component: NoEncontrado },
    ],
  },
];