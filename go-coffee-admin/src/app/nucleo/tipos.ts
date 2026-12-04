/*
 * Tipos de los datos que viajan entre el panel y el servicio. Se importan del
 * contrato que declara el propio servicio 
 */
import type {
  CicloAdministracionRespuesta,
  CicloRespuesta,
  CobroRegistradoRespuesta,
  CobroRespuesta,
  Json,
  ModificacionPlanRespuesta,
  OpcionesCambioPlanRespuesta,
  PlanAdministracionRespuesta,
  PlanRespuesta,
  SolicitudCambioPlanRespuesta,
  SuscripcionRespuesta,
} from '@contrato';

export type {
  CrearPlanCuerpo,
  CredencialesCuerpo,
  DiaSemana,
  EstadoCobro,
  EstadoEntrega,
  EstadoPlan,
  EstadoSolicitud,
  EstadoSuscripcion,
  FiltrosCiclosConsulta,
  FrecuenciaEntrega,
  MarcaTarjeta,
  ModificarPlanCuerpo,
  RegistrarCobroCuerpo,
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
  ESTADOS_PLAN,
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