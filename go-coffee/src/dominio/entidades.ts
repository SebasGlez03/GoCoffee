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
} from './tipos';

export interface Usuario {
  idUsuario: number;
  email: string;
  passwordHash: string;
  suscripciones: Suscripcion[];
  rol: Rol;
}

export interface Suscripcion {
  idSuscripcion: number;
  usuarioId: number | null;
  planId: number;
  plan?: {
    idPlan: number;
    nombre: string;
    cantidadBolsas: number;
    precio: number;
    frecuenciaEntrega: FrecuenciaEntrega;
  };
  diaSemanaEntrega: DiaSemana;
  tipoMolienda: TipoMolienda;
  fechaInicio: Date;
  direccionEntrega: DireccionEntrega;
  estadoSuscripcion: EstadoSuscripcion;
  motivoSuspension?: string | null;
  ciclos: Ciclo[];
}

export interface DireccionEntrega {
  idDireccionEntrega: number;
  calle: string;
  codigoPostal: string;
  numeroCasa: string;
  estado: string;
}

// TODO: Hay que poner la especificacion de los planes en base al negocio del cafe
export interface Plan {
  idPlan?: number;
  nombre: string;
  cantidadBolsas: number;
  precio: number;
  remplazadoPorId?: number;
  fechaCreacion: Date;
  estado: EstadoPlan;
  frecuenciaEntrega: FrecuenciaEntrega;
}

export interface Ciclo {
  planIdAplicado?: number | null;
  precioAplicado?: number | null;
  idCiclo: number;
  fechaProgramada: Date;
  numCiclo: number;
  entrega: Entrega | null;
  cobro: Cobro | null;
}

export interface Cobro {
  idCobro: number;
  fechaCobro: Date;
  estado: EstadoCobro;
}

export interface Entrega {
  idEntrega: number;
  fechaProgramada: Date;
  estadoEntrega: EstadoEntrega;
}

export interface SolicitudCambioPlanSuscrito {
  id: number;
  suscripcion: Suscripcion;
  planAnterior: Plan;
  planNuevo: Plan;
  fechaNuevoCiclo: Date;
  fechaSolicitud: Date;
  fechaResolucion: Date;
  estadoSolicitud: EstadoSolicitud;
}
