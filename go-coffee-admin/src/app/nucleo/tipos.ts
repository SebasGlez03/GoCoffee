/*
 * Tipos de los datos que viajan entre el panel y el servicio. Se importan del
 * contrato que declara el propio servicio 
 */
import type {
  CicloAdministracionRespuesta,
  CicloRespuesta,
  CobroRegistradoRespuesta,
  CobroRespuesta,
  EntregaAdministracion as EntregaAdministracionRespuesta,
  Json,
  ModificacionPlanRespuesta,
  OpcionesCambioPlanRespuesta,
  PlanAdministracionRespuesta,
  PlanRespuesta,
  SolicitudCambioPlanRespuesta,
  SuscripcionAdministracionDetalle as SuscripcionDetalleRespuesta,
  SuscripcionAdministracionResumen as SuscripcionResumenRespuesta,
  SuscripcionRespuesta,
  TableroRespuesta,
} from '@contrato';

export type {
  CambioEstadoEntregasRespuesta,
  CrearPlanCuerpo,
  CredencialesCuerpo,
  DiaSemana,
  EstadoCobro,
  EstadoEntrega,
  EstadoLogistico,
  EstadoPlan,
  EstadoSolicitud,
  EstadoSuscripcion,
  FiltrosCiclosConsulta,
  FrecuenciaEntrega,
  MarcaTarjeta,
  ModificarPlanCuerpo,
  PaginaRespuesta,
  RegistrarCobroCuerpo,
  ReporteArmadoRespuesta as ReporteArmado,
  ReporteGeneracionRespuesta as ReporteGeneracion,
  RespuestaError,
  RespuestaLogin,
  Rol,
  Sobre,
  TipoMolienda,
  UsuarioPublico as Usuario,
} from '@contrato';

export {
  ESTADOS_COBRO,
  ESTADOS_ENTREGA,
  ESTADOS_LOGISTICOS,
  ESTADOS_PLAN,
  ESTADOS_SOLICITUD,
  ESTADOS_SUSCRIPCION,
  FRECUENCIAS_ENTREGA,
  ROLES,
  TIPOS_MOLIENDA,
} from '@contrato';

export type Plan = Json<PlanRespuesta>;
export type PlanAdministracion = Json<PlanAdministracionRespuesta>;
export type ModificacionPlan = Json<ModificacionPlanRespuesta>;
export type Suscripcion = Json<SuscripcionRespuesta>;
export type Ciclo = Json<CicloRespuesta>;
export type OpcionesCambioPlan = Json<OpcionesCambioPlanRespuesta>;
export type SolicitudCambioPlan = Json<SolicitudCambioPlanRespuesta>;
export type Cobro = Json<CobroRespuesta>;
export type CobroRegistrado = Json<CobroRegistradoRespuesta>;
export type CicloAdministracion = Json<CicloAdministracionRespuesta>;
export type Tablero = Json<TableroRespuesta>;
export type SuscripcionResumen = Json<SuscripcionResumenRespuesta>;
export type SuscripcionDetalle = Json<SuscripcionDetalleRespuesta>;
export type EntregaAdministracion = Json<EntregaAdministracionRespuesta>;