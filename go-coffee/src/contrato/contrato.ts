/* aquí solo van tipos y constantes puras. No importar Nest,
 * Prisma, class-validator ni nada.
 */
import type {
  DiaSemana,
  EstadoCobro,
  EstadoEntrega,
  EstadoPlan,
  EstadoSolicitud,
  EstadoSuscripcion,
  FrecuenciaEntrega,
  Rol,
  TipoMolienda,
} from '../dominio/tipos';

/** Listas de valores válidos (las mismas que valida el servicio). */
export {
  DIAS_SEMANA,
  ESTADOS_COBRO,
  ESTADOS_ENTREGA,
  ESTADOS_PLAN,
  ESTADOS_SOLICITUD,
  ESTADOS_SUSCRIPCION,
  FRECUENCIAS_ENTREGA,
  ROLES,
  TIPOS_MOLIENDA,
} from '../dominio/tipos';

export type {
  DiaSemana,
  EstadoCobro,
  EstadoEntrega,
  EstadoPlan,
  EstadoSolicitud,
  EstadoSuscripcion,
  FrecuenciaEntrega,
  Rol,
  TipoMolienda,
};

/** Convierte un tipo del servidor a lo que realmente viaja por JSON. */
export type Json<T> = T extends Date
  ? string
  : T extends (infer U)[]
    ? Json<U>[]
    : T extends object
      ? { [K in keyof T]: Json<T[K]> }
      : T;

/* ------------------------------------------------------------------ */
/* Formato uniforme de respuesta                                       */
/* ------------------------------------------------------------------ */

/** Toda respuesta exitosa viene envuelta en este sobre (SobreInterceptor). */
export interface Sobre<T> {
  data: T;
  meta: {
    ruta: string;
    duracionMs: number;
    timestamp: string;
  };
}

/** Toda respuesta con error tiene esta forma (FiltroErrores). */
export interface RespuestaError {
  statusCode: number;
  /** Código del error: nombre del error de dominio o nombre HTTP. */
  error: string;
  /** Texto para el usuario; en errores de validación es una lista. */
  message: string | string[];
  path: string;
  timestamp: string;
}

/* ------------------------------------------------------------------ */
/* Autenticación                                                        */
/* ------------------------------------------------------------------ */

export interface CredencialesCuerpo {
  email: string;
  password: string;
}

export interface UsuarioPublico {
  idUsuario: number;
  email: string;
  rol: Rol;
}

export interface RespuestaLogin {
  access_token: string;
  user: UsuarioPublico;
}

/* ------------------------------------------------------------------ */
/* Planes                                                              */
/* ------------------------------------------------------------------ */

export interface PlanRespuesta {
  idPlan?: number;
  nombre: string;
  cantidadBolsas: number;
  precio: number;
  remplazadoPorId?: number;
  fechaCreacion: Date;
  estado: EstadoPlan;
  frecuenciaEntrega: FrecuenciaEntrega;
}

export interface CrearPlanCuerpo {
  nombre: string;
  cantidadBolsas: number;
  precio: number;
  frecuenciaEntrega: FrecuenciaEntrega;
}

/** Retirar un plan es pasarlo a INACTIVO; reactivarlo, a ACTUAL. */
export type EstadoPlanEditable = 'ACTUAL' | 'INACTIVO';

export interface ModificarPlanCuerpo {
  id: number;
  nombre?: string;
  cantidadBolsas?: number;
  precio?: number;
  frecuenciaEntrega?: FrecuenciaEntrega;
  estadoPlan?: EstadoPlanEditable;
}

/**
 * Si cambian precio, bolsas o frecuencia de un plan con suscripciones vigentes,
 * se crea una versión nueva y la anterior queda OBSOLETO para quienes ya la tienen.
 */
export interface ModificacionPlanRespuesta {
  plan: PlanRespuesta;
  nuevaVersion: boolean;
  idPlanAnterior: number | null;
  suscripcionesConservadas: number;
}

/** Plan con sus conteos de suscripciones (backoffice). */
export interface PlanAdministracionRespuesta extends PlanRespuesta {
  idPlan: number;
  /** ACTIVA, PAUSADA o SUSPENDIDA. */
  suscripcionesVigentes: number;
  suscripcionesTotales: number;
}

/* ------------------------------------------------------------------ */
/* Suscripciones                                                       */
/* ------------------------------------------------------------------ */

export interface DireccionEntregaCuerpo {
  idDireccionEntrega?: number;
  calle: string;
  codigoPostal: string;
  numeroCasa: string;
  estado: string;
}

export interface CrearSuscripcionCuerpo {
  planId: number;
  diaSemanaEntrega: DiaSemana;
  tipoMolienda: TipoMolienda;
  /** Fecha ISO futura. */
  fechaInicio: string;
  direccionEntrega: DireccionEntregaCuerpo;
  estadoSuscripcion: EstadoSuscripcion;
}

export interface ModificarSuscripcionCuerpo {
  diaSemanaEntrega?: DiaSemana;
  tipoMolienda?: TipoMolienda;
  fechaInicio?: string;
  direccionEntrega?: DireccionEntregaCuerpo;
  estadoSuscripcion?: EstadoSuscripcion;
}

export interface PlanDeSuscripcion {
  idPlan: number;
  nombre: string;
  cantidadBolsas: number;
  precio: number;
  frecuenciaEntrega: FrecuenciaEntrega;
}

export interface CicloRespuesta {
  idCiclo: number;
  numCiclo: number;
  fechaProgramada: Date;
  planIdAplicado?: number | null;
  precioAplicado?: number | null;
  entrega: {
    idEntrega: number;
    fechaProgramada: Date;
    estadoEntrega: EstadoEntrega;
  } | null;
  cobro: {
    idCobro: number;
    fechaCobro: Date;
    estado: EstadoCobro;
  } | null;
}

export interface SuscripcionRespuesta {
  id: number;
  usuarioId: number | null;
  plan: PlanDeSuscripcion | null;
  diaSemanaEntrega: DiaSemana;
  tipoMolienda: TipoMolienda;
  fechaInicio: string;
  direccionEntrega: DireccionEntregaCuerpo & { idDireccionEntrega: number };
  estadoSuscripcion: EstadoSuscripcion;
  motivoSuspension?: string | null;
  ciclos: CicloRespuesta[];
  ultimaEntregaPagada: {
    idEntrega: number;
    numCiclo: number;
    fechaProgramada: string;
    estadoEntrega: EstadoEntrega;
  } | null;
}

/* ------------------------------------------------------------------ */
/* Cambios de plan                                                     */
/* ------------------------------------------------------------------ */

export interface PlanCambio {
  planId: number;
  nombre: string;
  precio: number;
  cantidadBolsas: number;
  frecuenciaEntrega: FrecuenciaEntrega;
}

export interface OpcionesCambioPlanRespuesta {
  planes: PlanCambio[];
  numCicloAplicacion: number;
  fechaNuevoCiclo: Date;
  ciclosAplicacion: { numCiclo: number; fecha: Date }[];
}

export interface SolicitarCambioPlanCuerpo {
  planId: number;
  precioEsperado: number;
  numCicloAplicacion: number;
}

export interface ResolverCambioPlanCuerpo {
  /** Al aprobar, el administrador puede mover el ciclo de aplicación a otro de los próximos 12. */
  numCicloAplicacion?: number;
  aceptar: boolean;
}

export interface SolicitudCambioPlanRespuesta {
  idSolicitud: number;
  idSuscripcion: number;
  planAnterior: PlanCambio;
  planNuevo: PlanCambio;
  nombreAnterior: string | null;
  nombreNuevo: string | null;
  precioAnterior: number | null;
  precioNuevo: number | null;
  numCicloAplicacion: number;
  fechaNuevoCiclo: Date;
  fechaSolicitud: Date;
  fechaResolucion: Date | null;
  fechaAplicacion: Date | null;
  estadoSolicitud: EstadoSolicitud;
  suscripcion: {
    usuarioId: number | null;
    usuario: { email: string } | null;
  };
}

/* ------------------------------------------------------------------ */
/* Cobros y método de pago                                              */
/* ------------------------------------------------------------------ */

export const MARCAS_TARJETA = ['VISA', 'MASTERCARD', 'AMEX', 'OTRA'] as const;
export type MarcaTarjeta = (typeof MARCAS_TARJETA)[number];

export interface MetodoPagoCuerpo {
  titular: string;
  marca: MarcaTarjeta;
  ultimos4: string;
}

export interface MetodoPagoRespuesta extends MetodoPagoCuerpo {
  actualizadoEn: Date;
}

export interface CobroRespuesta {
  idCobro: number;
  fechaCobro: Date;
  estadoCobro: EstadoCobro;
  monto: number | null;
  referencia: string | null;
  ciclo: {
    numCiclo: number;
    fechaProgramada: Date;
    suscripcion: { idSuscripcion: number } | null;
  } | null;
  registradoPor: { email: string } | null;
}

/** Respuesta de POST /cobros (backoffice). */
export interface CobroRegistradoRespuesta
  extends Omit<CobroRespuesta, 'ciclo'> {
  cicloId: number | null;
}

export interface RegistrarCobroCuerpo {
  idSuscripcion: number;
  numCiclo: number;
  estadoCobro: EstadoCobro;
  referencia?: string;
}

/* ------------------------------------------------------------------ */
/* Administración (backoffice)                                          */
/* ------------------------------------------------------------------ */

export interface FiltrosCiclosConsulta {
  desde?: string;
  hasta?: string;
  estadoEntrega?: EstadoEntrega;
  estadoCobro?: EstadoCobro;
  idSuscripcion?: number;
}

export interface CicloAdministracionRespuesta {
  idCiclo: number;
  numCiclo: number;
  fechaProgramada: Date;
  precioAplicado: number | null;
  suscripcionId: number | null;
  entrega: {
    idEntrega: number;
    fechaEntrega: Date;
    estadoEntrega: EstadoEntrega;
  } | null;
  suscripcion: {
    idSuscripcion: number;
    estadoSuscripcion: EstadoSuscripcion;
    usuario: { email: string } | null;
    plan: { nombre: string };
  } | null;
  cobros: {
    idCobro: number;
    fechaCobro: Date;
    estadoCobro: EstadoCobro;
    monto: number | null;
  }[];
}

export interface PaginaRespuesta<T> {
  elementos: T[];
  total: number;
  pagina: number;
  porPagina: number;
  totalPaginas: number;
}

export interface FiltrosSuscripcionesConsulta {
  /** Correo del cliente (parcial) o número de suscripción. */
  q?: string;
  estado?: EstadoSuscripcion;
  planId?: number;
  pagina?: number;
  porPagina?: number;
}

export interface PlanResumen {
  idPlan: number;
  nombre: string;
  precio: number;
  cantidadBolsas: number;
  frecuenciaEntrega: FrecuenciaEntrega;
  estado: EstadoPlan;
}

export interface SuscripcionAdministracionResumen {
  id: number;
  cliente: { idUsuario: number; email: string } | null;
  plan: PlanResumen;
  estadoSuscripcion: EstadoSuscripcion;
  motivoSuspension: string | null;
  diaSemanaEntrega: DiaSemana;
  tipoMolienda: TipoMolienda;
  fechaInicio: Date;
  proximaEntrega: {
    numCiclo: number;
    fecha: Date;
    estadoEntrega: EstadoEntrega;
    pagada: boolean;
  } | null;
  /** Ciclos con un cobro FALLIDO que todavía no tienen uno PAGADO. */
  cobrosFallidosPendientes: number;
}

export interface CicloSuscripcionAdministracion {
  idCiclo: number;
  numCiclo: number;
  fechaProgramada: Date;
  plan: { idPlan: number; nombre: string } | null;
  precioAplicado: number | null;
  entrega: { idEntrega: number; estadoEntrega: EstadoEntrega } | null;
  cobros: {
    idCobro: number;
    fechaCobro: Date;
    estadoCobro: EstadoCobro;
    monto: number | null;
    referencia: string | null;
  }[];
}

export interface SuscripcionAdministracionDetalle extends SuscripcionAdministracionResumen {
  direccionEntrega: (DireccionEntregaCuerpo & { idDireccionEntrega: number }) | null;
  ciclos: CicloSuscripcionAdministracion[];
  cambiosPlan: {
    idSolicitud: number;
    planAnterior: string;
    planNuevo: string;
    precioAnterior: number | null;
    precioNuevo: number | null;
    numCicloAplicacion: number;
    fechaNuevoCiclo: Date;
    fechaSolicitud: Date;
    fechaResolucion: Date | null;
    fechaAplicacion: Date | null;
    estadoSolicitud: EstadoSolicitud;
  }[];
}

/** Estados a los que el personal puede mover una entrega, en este orden. */
export const ESTADOS_LOGISTICOS = ['ARMADA', 'ENVIADA', 'ENTREGADA'] as const;
export type EstadoLogistico = (typeof ESTADOS_LOGISTICOS)[number];

export interface FiltrosEntregasConsulta {
  /** Día de entrega, AAAA-MM-DD. */
  fecha: string;
  estado?: EstadoEntrega;
}

export interface EntregaAdministracion {
  idEntrega: number;
  fecha: Date;
  estadoEntrega: EstadoEntrega;
  pagada: boolean;
  idSuscripcion: number;
  numCiclo: number;
  cliente: string | null;
  plan: { idPlan: number; nombre: string; cantidadBolsas: number } | null;
  tipoMolienda: TipoMolienda;
  estadoSuscripcion: EstadoSuscripcion;
  direccionEntrega: (DireccionEntregaCuerpo & { idDireccionEntrega: number }) | null;
}

export interface CambiarEstadoEntregaCuerpo {
  estado: EstadoLogistico;
}

export interface CambiarEstadoEntregasCuerpo {
  ids: number[];
  estado: EstadoLogistico;
}

export interface CambioEstadoEntregasRespuesta {
  estado: EstadoLogistico;
  actualizadas: number[];
  rechazadas: { idEntrega: number; motivo: string }[];
}

export interface GenerarEntregasCuerpo {
  /** Fecha de corte, AAAA-MM-DD: se generan las entregas hasta ese día. */
  hasta: string;
}

export interface ReporteGeneracionRespuesta {
  hasta: string;
  generadas: number;
  suscripcionesConNuevas: number;
  suscripcionesAlDia: number;
  omitidas: { PAUSADA: number; SUSPENDIDA: number; CANCELADA: number };
  conError: number[];
  /** Entregas que quedaron en el periodo (de hoy a la fecha de corte). */
  periodo: { programadas: number; saltadas: number };
  /** Ciclos repetidos en la base de datos después de generar (debe ser 0). */
  duplicados: number;
}

export interface ReporteArmadoRespuesta {
  fecha: string;
  totalEntregas: number;
  totalBolsas: number;
  porPlan: { idPlan: number; nombre: string; cantidadBolsas: number; entregas: number; bolsas: number }[];
  porMolienda: { tipoMolienda: TipoMolienda; entregas: number; bolsas: number }[];
  detalle: {
    idPlan: number;
    nombre: string;
    tipoMolienda: TipoMolienda;
    entregas: number;
    bolsas: number;
  }[];
  /** Entregas del día que no entran al armado. */
  excluidas: { sinPago: number; yaArmadas: number; saltadas: number };
}

export interface TableroRespuesta {
  periodo: { desde: Date; hasta: Date };
  /** Suscripciones por estado actual. */
  suscripciones: Record<EstadoSuscripcion, number> & { total: number };
  /** Canceladas dentro del periodo (mes actual). */
  canceladasEnElPeriodo: number;
  /** Suma de las suscripciones activas: SEMANAL ×52/12, QUINCENAL ×2, MENSUAL ×1. */
  ingresoRecurrenteMensual: number;
  cobradoEnElMes: number;
  cobrosFallidosPendientes: number;
  solicitudesCambioPendientes: number;
  despacho: {
    /** Pagadas y programadas para los próximos 7 días (incluye atrasadas). */
    porArmar: number;
    armadas: number;
    enviadas: number;
    /** Programadas para los próximos 7 días sin cobro pagado. */
    sinPago: number;
  };
  proximosDias: { fecha: string; programadas: number; pagadas: number }[];
  planesActivos: { nombre: string; suscripciones: number; ingresoMensual: number }[];
}
