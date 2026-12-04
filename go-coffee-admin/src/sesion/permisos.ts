import type { Rol } from '../compartido/tipos';

/**
 * Esta tabla solo acomoda la interfaz (menú y rutas) Quien protege de
 * verdad es el servicio, cada endpoint revisa el rol con @Roles().
 */
export type Modulo = 'tablero' | 'planes' | 'suscripciones' | 'entregas' | 'cobros' | 'cambiosPlan';

/** Roles que pueden entrar al panel. Un CLIENTE no. */
export const ROLES_PANEL: readonly Rol[] = ['ADMINISTRADOR', 'OPERADOR'];

export const PERMISOS: Record<Modulo, readonly Rol[]> = {
  tablero: ['ADMINISTRADOR', 'OPERADOR'],
  planes: ['ADMINISTRADOR'],
  suscripciones: ['ADMINISTRADOR', 'OPERADOR'],
  entregas: ['ADMINISTRADOR', 'OPERADOR'],
  cobros: ['ADMINISTRADOR'],
  cambiosPlan: ['ADMINISTRADOR'],
};

export const NOMBRE_ROL: Record<Rol, string> = {
  ADMINISTRADOR: 'Administrador',
  OPERADOR: 'Operador',
  CLIENTE: 'Cliente',
};

export function puedeEntrarAlPanel(rol: Rol | undefined): boolean {
  return rol !== undefined && ROLES_PANEL.includes(rol);
}

export function puede(rol: Rol | undefined, modulo: Modulo): boolean {
  return rol !== undefined && PERMISOS[modulo].includes(rol);
}