import { CanDeactivateFn } from '@angular/router';

export interface ConCambiosSinGuardar {
  hayCambiosSinGuardar(): boolean;
}

/** Pide confirmación antes de salir de un formulario con cambios sin guardar. */
export const cambiosSinGuardarGuard: CanDeactivateFn<ConCambiosSinGuardar> = (componente) =>
  !componente.hayCambiosSinGuardar() ||
  confirm('Tienes cambios sin guardar. Si sales de esta pantalla se perderán. ¿Quieres salir?');
