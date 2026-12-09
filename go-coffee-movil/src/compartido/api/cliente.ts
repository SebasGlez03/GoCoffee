import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { RespuestaError, Sobre } from '../tipos';
import { ErrorApi, interpretarError } from './errores';
import { almacen } from './token';

/*
 * ÚNICO punto de comunicación con el servicio del Avance 2 (igual que en el
 * portal). Lo único distinto es de dónde sale la dirección: en el teléfono
 * "localhost" es el propio teléfono, así que se escribe la IP de la
 * computadora que corre el servicio en .env (EXPO_PUBLIC_API_URL).
 */
const urlApi = process.env.EXPO_PUBLIC_API_URL?.trim();

if (!urlApi) {
  throw new Error(
    'Falta la variable EXPO_PUBLIC_API_URL. Copia .env.example a .env y escribe la dirección del servicio, por ejemplo http://192.168.1.50:3000.',
  );
}

export const URL_API = urlApi.replace(/\/+$/, '');

const http = axios.create({ baseURL: URL_API, timeout: 10000 });

http.interceptors.request.use((config) => {
  const token = almacen.leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let alExpirarSesion: (() => void) | null = null;

/** La sesión registra aquí qué hacer cuando la credencial ya no vale. */
export function registrarAlExpirarSesion(manejador: (() => void) | null) {
  alExpirarSesion = manejador;
}

http.interceptors.response.use(
  (respuesta) => respuesta,
  (error: unknown) => {
    if (!(error instanceof AxiosError)) {
      return Promise.reject(interpretarError(500, undefined));
    }
    const estado = error.response?.status ?? null;
    const errorApi = interpretarError(estado, error.response?.data as Partial<RespuestaError> | undefined);

    const llevabaToken =
      Boolean(error.config?.headers?.Authorization) && error.config?.url !== '/auth/login';
    if (estado === 401 && llevabaToken) alExpirarSesion?.();

    return Promise.reject(errorApi);
  },
);

async function pedir<T>(config: AxiosRequestConfig): Promise<T> {
  const respuesta = await http.request<Sobre<T>>(config);
  return respuesta.data.data;
}

export const api = {
  obtener: <T>(ruta: string, params?: object) => pedir<T>({ method: 'GET', url: ruta, params }),
  crear: <T>(ruta: string, cuerpo?: unknown) => pedir<T>({ method: 'POST', url: ruta, data: cuerpo }),
  modificar: <T>(ruta: string, cuerpo?: unknown) => pedir<T>({ method: 'PATCH', url: ruta, data: cuerpo }),
  reemplazar: <T>(ruta: string, cuerpo?: unknown) => pedir<T>({ method: 'PUT', url: ruta, data: cuerpo }),
};

export { ErrorApi };
