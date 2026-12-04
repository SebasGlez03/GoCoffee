// Error general
export class ErrorDeDominio extends Error {}

// Clasificacion de errores
export class ErrorDeValidacion extends ErrorDeDominio {}
export class ErrorNoEncontrado extends ErrorDeDominio {}
export class ErrorDeReglaDeNegocios extends ErrorDeDominio {}
export class ErrorDeConflicto extends ErrorDeDominio {}

export class SuscripcionDuplicadaError extends ErrorDeConflicto {
  constructor() {
    super('Ya tienes una suscripción a este plan.');
    this.name = 'SuscripcionDuplicadaError';
  }
}

// Errores de validacion (HTTP 400)
export class DiaSemanaEntregadoVacio extends ErrorDeValidacion {
  constructor() {
    super('No se asigno un valor al dia de entrega');
    this.name = 'DiaSemanaEntregadoVacio';
  }
}

export class FechaVacia extends ErrorDeValidacion {
  constructor() {
    super('No se asigno un valor a la fecha');
    this.name = 'FechaVacia'
  }
}

export class DireccionEntregaVacia extends ErrorDeValidacion {
  constructor() {
    super('No se asigno un valor a la direccion de entrega');
    this.name = 'DireccionEntregaVacia'
  }
}

export class EstadoSuscripcionVacio extends ErrorDeValidacion {
  constructor() {
    super('No se asigno un valor a el estado de la entrega');
    this.name = 'EstadoSuscripcionVacio'
  }
}

export class CiclosSuscripcionesVacios extends ErrorDeValidacion {
  constructor() {
    super('No se asignaron ciclos en la suscripcion');
    this.name = 'CiclosSuscripcionesVacios'
  }
}

export class IdInvalidoError extends ErrorDeValidacion {
  constructor() {
    super('El ID proporcionado no es válido.');
    this.name = 'IdInvalidoError'
  }
}

export class PlanDatosRequeridosError extends ErrorDeValidacion {
  constructor() {
    super('Los datos del plan son requeridos.');
    this.name = 'PlanDatosRequeridosError'
  }
}

export class NombrePlanVacioError extends ErrorDeValidacion {
  constructor() {
    super('El nombre del plan es obligatorio y no puede estar vacio.');
    this.name = 'NombrePlanVacioError'
  }
}

export class CantidadBolsasInvalidaError extends ErrorDeValidacion {
  constructor() {
    super('La cantidad de bolsas debe ser un número mayor a cero.');
    this.name = 'CantidadBolsasInvalidaError'
  }
}

export class PrecioInvalidoError extends ErrorDeValidacion {
  constructor() {
    super('El precio no es un valor válido.');
    this.name = 'PrecioInvalidoError'
  }
}

export class FrecuenciaPlanInvalidoError extends ErrorDeValidacion {
  constructor() {
    super('La frecuencia de entrega es obligatoria.');
    this.name = 'FrecuenciaPlanInvalidoError'
  }
}

export class TipoMoliendaInvalidoError extends ErrorDeValidacion {
  constructor(tipo: string, tiposValidos: readonly string[]) {
    super(
      `El tipo de molienda "${tipo}" no es válido; debe ser uno de: ${tiposValidos.join(', ')}.`,
    );
    this.name = 'TipoMoliendaInvalidoError'
  }
}

export class EstadoPlanInvalidoError extends ErrorDeValidacion {
  constructor(estado: string, estadosValidos: string[]) {
    super(
      `El estado "${estado}" no es válido; debe ser uno de : ${estadosValidos.join(', ')}.`,
    );
    this.name = 'EstadoPlanInvalidoError'
  }
}

export class FechaFueraDeRangoError extends ErrorDeValidacion {
  constructor(minima: string, maxima: string) {
    super(`Elige una fecha entre el ${minima} y el ${maxima}.`);
    this.name = 'FechaFueraDeRangoError';
  }
}

// No encontrados (HTTP 404)
export class SuscripcionNoEncontradaError extends ErrorNoEncontrado {
  constructor(idSuscripcion: number) {
    super(`No existe la suscripción con id ${idSuscripcion}.`);
    this.name = 'SuscripcionNoEncontradaError'
  }
}

export class PlanNoEncontradoError extends ErrorNoEncontrado {
  constructor(idPlan: number) {
    super(`No existe el idPlan ${idPlan}.`);
    this.name = 'PlanNoEncontradoError'
  }
}

export class EntregaNoEncontradaError extends ErrorNoEncontrado {
  constructor(idEntrega: number) {
    super(`No existe la entrega #${idEntrega}.`);
    this.name = 'EntregaNoEncontradaError';
  }
}

// Reglas de negocio (HTTP 409)
const NOMBRE_ESTADO_ENTREGA: Record<string, string> = {
  PROGRAMADA: 'Programada',
  SALTADA: 'Saltada',
  ARMADA: 'Armada',
  ENVIADA: 'Enviada',
  ENTREGADA: 'Entregada',
};

export class TransicionEntregaInvalidaError extends ErrorDeReglaDeNegocios {
  constructor(idEntrega: number, actual: string, nuevo: string, permitido: string | null) {
    super(
      `La entrega #${idEntrega} está ${NOMBRE_ESTADO_ENTREGA[actual] ?? actual}, no puede pasar a ${NOMBRE_ESTADO_ENTREGA[nuevo] ?? nuevo}.` +
        (permitido ? ` El siguiente paso es ${NOMBRE_ESTADO_ENTREGA[permitido]}.` : ''),
    );
    this.name = 'TransicionEntregaInvalidaError';
  }
}

export class EntregaSinPagoError extends ErrorDeReglaDeNegocios {
  constructor(idEntrega: number) {
    super(`La entrega #${idEntrega} no tiene un cobro pagado; registra el cobro antes de armarla.`);
    this.name = 'EntregaSinPagoError';
  }
}

export class PlanNoDisponibleError extends ErrorDeReglaDeNegocios {
  constructor(nombre: string) {
    super(`El plan "${nombre}" ya no acepta nuevas suscripciones.`);
    this.name = 'PlanNoDisponibleError';
  }
}

export class PlanRetiradoError extends ErrorDeReglaDeNegocios {
  constructor(nombre: string) {
    super(`El plan "${nombre}" ya está retirado.`);
    this.name = 'PlanRetiradoError';
  }
}

export class PlanReemplazadoError extends ErrorDeReglaDeNegocios {
  constructor(nombre: string, idNuevo: number | undefined) {
    super(
      `El plan "${nombre}" fue reemplazado por una versión nueva${idNuevo ? ` (#${idNuevo})` : ''}; los cambios se hacen en esa versión.`,
    );
    this.name = 'PlanReemplazadoError';
  }
}

export class SuscripcionInactivaError extends ErrorDeReglaDeNegocios {
  constructor(idSuscripcion: number) {
    super(
      `No se pueden generar entregas para el id de suscripción ${idSuscripcion} porque no se encuentra en estado ACTIVA.`,
    );
    this.name = 'SuscripcionInactivaError'
  }
}

export class SuscripcionCanceladaError extends ErrorDeReglaDeNegocios {
  constructor(idSuscripcion: number) {
    super(
      `La suscripción ${idSuscripcion} está cancelada; no se permiten modificaciones ni generación de entregas.`,
    );
    this.name = 'SuscripcionCanceladaError'
  }
}

export class EntregaDuplicadaError extends ErrorDeReglaDeNegocios {
  constructor(numCiclo: number) {
    super(
      `No se puede generar la entrega: ya existe una entrega registrada para el ciclo ${numCiclo}.`,
    );
    this.name = 'EntregaDuplicadaError'
  }
}

export class ModificacionEntregaEnProcesoError extends ErrorDeReglaDeNegocios {
  constructor() {
    super(
      'No se puede modificar ni cancelar una entrega que ya se encuentra Armada, Enviada o Entregada.',
    );
    this.name = 'ModificacionEntregaEnProcesoError'
  }
}

export class CambioRetroactivoError extends ErrorDeReglaDeNegocios {
  constructor(fechaSolicitada: Date) {
    super(
      `No se permite un cambio con fecha retroactiva: ${fechaSolicitada.toISOString().split('T')[0]}.`,
    );
    this.name = 'CambioRetroactivoError'
  }
}
