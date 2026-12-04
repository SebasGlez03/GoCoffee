import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { puede, type Modulo } from './permisos';
import { Sesion } from './sesion';

/** Ninguna pantalla del panel se ve sin sesión; recuerda a dónde iba el usuario. */
export const autenticadoGuard: CanActivateFn = (_ruta, estado) => {
  if (inject(Sesion).estaAutenticado()) return true;
  return inject(Router).createUrlTree(['/entrar'], { queryParams: { volver: estado.url } });
};

/** Si ya hay sesión, el inicio de sesión manda directo al tablero. */
export const invitadoGuard: CanActivateFn = () => {
  if (!inject(Sesion).estaAutenticado()) return true;
  return inject(Router).createUrlTree(['/tablero']);
};

/** El módulo de la ruta (data.modulo) tiene que estar permitido para el rol. */
export const permisoGuard: CanActivateFn = (ruta) => {
  const modulo = ruta.data['modulo'] as Modulo;
  if (puede(inject(Sesion).rol(), modulo)) return true;
  return inject(Router).createUrlTree(['/sin-permiso']);
};