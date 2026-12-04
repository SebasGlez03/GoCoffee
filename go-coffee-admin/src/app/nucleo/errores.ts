import { HttpErrorResponse } from '@angular/common/http';
import type { RespuestaError } from './tipos';

/** Tipos de falla. Las pantallas deciden que mostrar según el tipo */
export type TipoError =
  | 'sin-conexion'
  | 'sesion'
  | 'permiso'
  | 'no-encontrado'
  | 'validacion'
  | 'regla'
  | 'servidor';

export class ErrorApi extends Error {
  readonly tipo: TipoError;
  readonly estado: number | null;
  readonly codigo: string | null;

  constructor(tipo: TipoError, mensaje: string, estado: number | null, codigo: string | null) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.tipo = tipo;
    this.estado = estado;
    this.codigo = codigo;
  }
}

/** Mensajes para el operador según el codigo de error de dominio del servicio */
const MENSAJES_POR_CODIGO: Record<string, string> = {
  PlanNoEncontradoError: 'Ese plan no existe o ya fue retirado.',
  SuscripcionNoEncontradaError: 'No existe esa suscripción.',
  SuscripcionCanceladaError: 'La suscripción está cancelada y ya no se puede modificar.',
  SuscripcionInactivaError: 'La suscripción no está activa, por eso no genera entregas.',
  EntregaDuplicadaError: 'Esa entrega ya estaba generada.',
  ModificacionEntregaEnProcesoError:
    'Esa entrega ya se está preparando o ya salió, así que no se puede cambiar.',
  IdInvalidoError: 'El identificador no es válido.',
};

const MENSAJES_POR_TIPO: Record<TipoError, string> = {
  'sin-conexion':
    'No hay conexión con el servicio de GoCoffee. Revisa que esté encendido e inténtalo de nuevo.',
  sesion: 'Tu sesión expiró. Vuelve a iniciar sesión para continuar.',
  permiso: 'Tu rol no tiene permiso para hacer esta operación.',
  'no-encontrado': 'No se encontró lo que buscabas.',
  validacion: 'Algunos datos no son válidos. Revísalos e inténtalo de nuevo.',
  regla: 'El servicio rechazó la operación.',
  servidor: 'Ocurrió un error en el servicio. Inténtalo de nuevo en unos minutos.',
};

function tipoPorEstado(estado: number): TipoError {
  if (estado === 0) return 'sin-conexion';
  if (estado === 400) return 'validacion';
  if (estado === 401) return 'sesion';
  if (estado === 403) return 'permiso';
  if (estado === 404) return 'no-encontrado';
  if (estado === 409 || estado === 422) return 'regla';
  return 'servidor';
}

/** Los mensajes por defecto de class-validator vienen en inglés y son técnicos. */
function esTecnico(texto: string) {
  return /\b(should|must|property|constraint|undefined|null)\b/i.test(texto);
}

/**
 * Convierte cualquier error en un ErrorApi con un mensaje que el operador entienda
 */
export function aErrorApi(error: unknown): ErrorApi {
  if (error instanceof ErrorApi) return error;
  if (!(error instanceof HttpErrorResponse)) {
    return new ErrorApi('servidor', MENSAJES_POR_TIPO.servidor, null, null);
  }

  const tipo = tipoPorEstado(error.status);
  const cuerpo = (typeof error.error === 'object' ? error.error : null) as Partial<RespuestaError> | null;
  const codigo = typeof cuerpo?.error === 'string' ? cuerpo.error : null;

  if (codigo && MENSAJES_POR_CODIGO[codigo]) {
    return new ErrorApi(tipo, MENSAJES_POR_CODIGO[codigo], error.status, codigo);
  }

  // En 400, 401, 403 y 409 el servicio ya responde textos para el usuario
  if (['validacion', 'regla', 'permiso'].includes(tipo) || error.status === 401) {
    const mensajes = ([] as string[]).concat(cuerpo?.message ?? []);
    if (mensajes.length > 0 && !mensajes.some(esTecnico)) {
      return new ErrorApi(tipo, mensajes.join(' '), error.status, codigo);
    }
  }

  return new ErrorApi(tipo, MENSAJES_POR_TIPO[tipo], error.status || null, codigo);
}