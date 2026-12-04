import type { Rol } from '../nucleo/tipos';

export type Modulo = 'tablero' | 'planes' | 'suscripciones' | 'entregas' | 'cobros' | 'cambiosPlan';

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