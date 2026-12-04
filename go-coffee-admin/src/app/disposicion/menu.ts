import type { Modulo } from '../sesion/permisos';

export interface OpcionMenu {
  modulo: Modulo;
  ruta: string;
  texto: string;
  icono: string;
}

export const MENU: OpcionMenu[] = [
  { modulo: 'tablero', ruta: '/tablero', texto: 'Tablero', icono: '📊' },
  { modulo: 'planes', ruta: '/planes', texto: 'Planes', icono: '☕' },
  { modulo: 'suscripciones', ruta: '/suscripciones', texto: 'Suscripciones', icono: '👥' },
  { modulo: 'entregas', ruta: '/entregas', texto: 'Entregas y armado', icono: '📦' },
  { modulo: 'cobros', ruta: '/cobros', texto: 'Cobros', icono: '💳' },
  { modulo: 'cambiosPlan', ruta: '/cambios-plan', texto: 'Cambios de plan', icono: '🔁' },
];