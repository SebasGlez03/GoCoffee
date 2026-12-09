import * as SecureStore from 'expo-secure-store';

/*
 * Único lugar donde se guarda la credencial en el teléfono.
 * Se guarda cifrada en el llavero del aparato (Keychain en iOS, Keystore en
 * Android) y se mantiene una copia en memoria para leerla sin esperar.
 */
const CLAVE_TOKEN = 'gocoffee.token';
const CLAVE_USUARIO = 'gocoffee.usuario';

let token: string | null = null;
let usuario: string | null = null;

async function seguro<T>(accion: () => Promise<T>, porDefecto: T): Promise<T> {
  try {
    return await accion();
  } catch {
    return porDefecto; // almacenamiento no disponible: la sesión dura lo que la app esté abierta
  }
}

export const almacen = {
  /** Se llama una vez al abrir la app. */
  async cargar() {
    token = await seguro(() => SecureStore.getItemAsync(CLAVE_TOKEN), null);
    usuario = await seguro(() => SecureStore.getItemAsync(CLAVE_USUARIO), null);
  },
  leerToken: () => token,
  leerUsuario: () => usuario,
  async guardar(nuevoToken: string, nuevoUsuario: unknown) {
    token = nuevoToken;
    usuario = JSON.stringify(nuevoUsuario);
    await seguro(() => SecureStore.setItemAsync(CLAVE_TOKEN, nuevoToken), undefined);
    await seguro(() => SecureStore.setItemAsync(CLAVE_USUARIO, usuario!), undefined);
  },
  async borrar() {
    token = null;
    usuario = null;
    await seguro(() => SecureStore.deleteItemAsync(CLAVE_TOKEN), undefined);
    await seguro(() => SecureStore.deleteItemAsync(CLAVE_USUARIO), undefined);
  },
};

/** Lee la fecha de vencimiento del JWT (sin verificarlo: eso lo hace el servicio). */
export function tokenVencido(valor: string): boolean {
  try {
    const carga = JSON.parse(
      atob(valor.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
    ) as { exp?: number };
    return typeof carga.exp === 'number' && carga.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}
