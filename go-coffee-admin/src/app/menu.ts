import type { Modulo } from '../sesion/permisos';

/**Opciones del menú lateral */
export interface OpcionMenu {
  modulo: Modulo;
  ruta: string;
  texto: string;
  icono: string;
  atajo: string;
}

export const MENU: OpcionMenu[] = [
  { modulo: 'tablero', ruta: '/tablero', texto: 'Tablero', icono: '📊', atajo: 't' },
  { modulo: 'planes', ruta: '/planes', texto: 'Planes', icono: '☕', atajo: 'p' },
  { modulo: 'suscripciones', ruta: '/suscripciones', texto: 'Suscripciones', icono: '👥', atajo: 's' },
  { modulo: 'entregas', ruta: '/entregas', texto: 'Entregas y armado', icono: '📦', atajo: 'e' },
  { modulo: 'cobros', ruta: '/cobros', texto: 'Cobros', icono: '💳', atajo: 'c' },
  { modulo: 'cambiosPlan', ruta: '/cambios-plan', texto: 'Cambios de plan', icono: '🔁', atajo: 'm' },
];