import { HttpClient, HttpParams, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from './config';
import type { Sobre } from './tipos';

type Parametros = Record<string, string | number | boolean | undefined | null>;

function aHttpParams(parametros?: Parametros): HttpParams | undefined {
  if (!parametros) return undefined;
  let params = new HttpParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== null && valor !== '') params = params.set(clave, String(valor));
  }
  return params;
}


@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  obtener<T>(ruta: string, parametros?: Parametros): Observable<T> {
    return this.http
      .get<Sobre<T>>(`${API_URL}${ruta}`, { params: aHttpParams(parametros) })
      .pipe(map((r) => r.data));
  }

  crear<T>(ruta: string, cuerpo?: unknown): Observable<T> {
    return this.http.post<Sobre<T>>(`${API_URL}${ruta}`, cuerpo ?? {}).pipe(map((r) => r.data));
  }

  modificar<T>(ruta: string, cuerpo: unknown): Observable<T> {
    return this.http.patch<Sobre<T>>(`${API_URL}${ruta}`, cuerpo).pipe(map((r) => r.data));
  }

  reemplazar<T>(ruta: string, cuerpo: unknown): Observable<T> {
    return this.http.put<Sobre<T>>(`${API_URL}${ruta}`, cuerpo).pipe(map((r) => r.data));
  }

  eliminar<T>(ruta: string): Observable<T> {
    return this.http.delete<Sobre<T>>(`${API_URL}${ruta}`).pipe(map((r) => r.data));
  }
}

/**
 * Lectura reactiva con httpResource: se vuelve a pedir sola cuando cambian las
 * señales que usa `ruta` o `parametros`. Si `ruta` regresa undefined, no pide nada.
 */
export function recursoApi<T>(ruta: () => string | undefined, parametros?: () => Parametros) {
  return httpResource<T>(
    () => {
      const r = ruta();
      return r === undefined ? undefined : { url: `${API_URL}${r}`, params: aHttpParams(parametros?.()) };
    },
    { parse: (respuesta) => (respuesta as Sobre<T>).data },
  );
}