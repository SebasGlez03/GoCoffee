import type {
  DiaSemana,
  EstadoCobro,
  EstadoEntrega,
  EstadoLogistico,
  EstadoPlan,
  EstadoSolicitud,
  EstadoSuscripcion,
  FrecuenciaEntrega,
  MarcaTarjeta,
  TipoMolienda,
} from './tipos';

/** Textos y formatos que se repiten en varias pantallas. */

const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const formatoFecha = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const formatoFechaCorta = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const formatoFechaLarga = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const moneda = (valor: number) => formatoMoneda.format(valor);
export const fecha = (iso: string) => formatoFecha.format(new Date(iso));
export const fechaCorta = (iso: string) => formatoFechaCorta.format(new Date(iso));
export const fechaLarga = (iso: string) => formatoFechaLarga.format(new Date(iso));

export const NOMBRE_DIA: Record<DiaSemana, string> = {
  LUNES: 'Lunes',
  MARTES: 'Martes',
  MIERCOLES: 'Miércoles',
  JUEVES: 'Jueves',
  VIERNES: 'Viernes',
  SABADO: 'Sábado',
  DOMINGO: 'Domingo',
};

export const NOMBRE_FRECUENCIA: Record<FrecuenciaEntrega, string> = {
  SEMANAL: 'Semanal',
  QUINCENAL: 'Quincenal',
  MENSUAL: 'Mensual',
};

export const DETALLE_FRECUENCIA: Record<FrecuenciaEntrega, string> = {
  SEMANAL: 'una entrega cada 7 días',
  QUINCENAL: 'una entrega cada 15 días',
  MENSUAL: 'una entrega cada 31 días',
};

export const NOMBRE_MOLIENDA: Record<TipoMolienda, string> = {
  'EXTRA-FINA': 'Extra fina',
  FINA: 'Fina',
  'MEDIA-FINA': 'Media fina',
  MEDIA: 'Media',
  'MEDIA-GRUESA': 'Media gruesa',
  GRUESA: 'Gruesa',
};

export const NOMBRE_ESTADO_PLAN: Record<EstadoPlan, string> = {
  ACTUAL: 'Vigente',
  INACTIVO: 'Retirado',
  OBSOLETO: 'Reemplazado',
};

export const NOMBRE_ESTADO_SUSCRIPCION: Record<EstadoSuscripcion, string> = {
  ACTIVA: 'Activa',
  PAUSADA: 'Pausada',
  SUSPENDIDA: 'Suspendida',
  CANCELADA: 'Cancelada',
};

export const NOMBRE_ESTADO_ENTREGA: Record<EstadoEntrega, string> = {
  PROGRAMADA: 'Programada',
  SALTADA: 'Saltada',
  ARMADA: 'Armada',
  ENVIADA: 'Enviada',
  ENTREGADA: 'Entregada',
};

/** Texto del botón que lleva una entrega a ese estado. */
export const ACCION_ESTADO_ENTREGA: Record<EstadoLogistico, string> = {
  ARMADA: 'Marcar armada',
  ENVIADA: 'Marcar enviada',
  ENTREGADA: 'Marcar entregada',
};

/** Siguiente estado de una entrega */
export const SIGUIENTE_ESTADO_ENTREGA: Partial<Record<EstadoEntrega, EstadoLogistico>> = {
  PROGRAMADA: 'ARMADA',
  ARMADA: 'ENVIADA',
  ENVIADA: 'ENTREGADA',
};

export const NOMBRE_ESTADO_COBRO: Record<EstadoCobro, string> = {
  PAGADO: 'Pagado',
  FALLIDO: 'Fallido',
};

export const NOMBRE_ESTADO_SOLICITUD: Record<EstadoSolicitud, string> = {
  PENDIENTE: 'Pendiente de aprobación',
  ACEPTADA: 'Aprobada',
  RECHAZADA: 'Rechazada',
};

export const NOMBRE_MARCA: Record<MarcaTarjeta, string> = {
  VISA: 'Visa',
  MASTERCARD: 'Mastercard',
  AMEX: 'American Express',
  OTRA: 'Otra',
};

/** Color de cada estado */
export type Tono = 'exito' | 'advertencia' | 'peligro' | 'info' | 'neutro';

export const TONO_PLAN: Record<EstadoPlan, Tono> = {
  ACTUAL: 'exito',
  INACTIVO: 'neutro',
  OBSOLETO: 'info',
};

export const TONO_SUSCRIPCION: Record<EstadoSuscripcion, Tono> = {
  ACTIVA: 'exito',
  PAUSADA: 'advertencia',
  SUSPENDIDA: 'peligro',
  CANCELADA: 'neutro',
};

export const TONO_ENTREGA: Record<EstadoEntrega, Tono> = {
  PROGRAMADA: 'info',
  SALTADA: 'neutro',
  ARMADA: 'advertencia',
  ENVIADA: 'advertencia',
  ENTREGADA: 'exito',
};

export const TONO_SOLICITUD: Record<EstadoSolicitud, Tono> = {
  PENDIENTE: 'advertencia',
  ACEPTADA: 'exito',
  RECHAZADA: 'neutro',
};

export const TONO_COBRO: Record<EstadoCobro, Tono> = {
  PAGADO: 'exito',
  FALLIDO: 'peligro',
};

export const bolsas = (n: number) => `${n} ${n === 1 ? 'bolsa' : 'bolsas'} de 250 g`;

/** Fecha de hoy en la zona del equipo, como AAAA-MM-DD. */
export function hoy(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function sumarDias(fechaIso: string, dias: number): string {
  const d = new Date(`${fechaIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export const esFechaIso = (texto: string | undefined): texto is string =>
  !!texto && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto));
