import { api } from '../compartido/api/cliente';
import type { CredencialesCuerpo, RespuestaLogin } from '../compartido/tipos';

/** El panel no tiene registro, las cuentas del personal se crean con el seed. */
export function iniciarSesion(credenciales: CredencialesCuerpo) {
  return api.crear<RespuestaLogin>('/auth/login', credenciales);
}