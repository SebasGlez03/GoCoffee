import { Routes } from '@angular/router';
import { cambiosSinGuardarGuard } from './compartido/cambios-sin-guardar.guard';
import { NoEncontrado } from './compartido/no-encontrado';
import { Pendiente } from './compartido/pendiente';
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
        data: { modulo: 'tablero', titulo: 'Tablero' },
        component: Pendiente,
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
        title: 'Suscripciones · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'suscripciones', titulo: 'Suscripciones' },
        component: Pendiente,
      },
      {
        path: 'entregas',
        title: 'Entregas y armado · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'entregas', titulo: 'Entregas y armado' },
        component: Pendiente,
      },
      {
        path: 'cobros',
        title: 'Cobros · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'cobros', titulo: 'Cobros' },
        component: Pendiente,
      },
      {
        path: 'cambios-plan',
        title: 'Cambios de plan · GoCoffee',
        canActivate: [permisoGuard],
        data: { modulo: 'cambiosPlan', titulo: 'Cambios de plan' },
        component: Pendiente,
      },
      { path: 'sin-permiso', title: 'Sin acceso · GoCoffee', component: SinPermiso },
      { path: '**', title: 'No encontrado · GoCoffee', component: NoEncontrado },
    ],
  },
];