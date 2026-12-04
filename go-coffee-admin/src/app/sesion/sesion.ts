import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map } from 'rxjs';
import { Api } from '../nucleo/api';
import { ErrorApi } from '../nucleo/errores';
import { almacen, tokenVencido } from '../nucleo/token';
import { ROLES, type RespuestaLogin, type Usuario } from '../nucleo/tipos';
import { puedeEntrarAlPanel } from './permisos';

export interface AvisoSesion {
  tono: 'info' | 'advertencia';
  texto: string;
}

const EXPIRADA: AvisoSesion = {
  tono: 'advertencia',
  texto: 'Tu sesión expiró. Vuelve a iniciar sesión para continuar.',
};

function esUsuario(valor: unknown): valor is Usuario {
  if (typeof valor !== 'object' || valor === null) return false;
  const v = valor as Record<string, unknown>;
  return (
    typeof v['idUsuario'] === 'number' &&
    typeof v['email'] === 'string' &&
    ROLES.some((rol) => rol === v['rol'])
  );
}

/** Lee la sesión guardada; la descarta si venció o si el rol no es del panel. */
function leerSesionGuardada(): { token: string | null; usuario: Usuario | null; aviso: AvisoSesion | null } {
  const token = almacen.leerToken();
  const guardado = almacen.leerUsuario();
  if (token && guardado) {
    if (tokenVencido(token)) {
      almacen.borrar();
      return { token: null, usuario: null, aviso: EXPIRADA };
    }
    try {
      const usuario: unknown = JSON.parse(guardado);
      if (esUsuario(usuario) && puedeEntrarAlPanel(usuario.rol)) return { token, usuario, aviso: null };
    } catch {
      // dato dañado: se descarta abajo
    }
  }
  almacen.borrar();
  return { token: null, usuario: null, aviso: null };
}

@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly inicial = leerSesionGuardada();

  private readonly _token = signal<string | null>(this.inicial.token);
  private readonly _usuario = signal<Usuario | null>(this.inicial.usuario);

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly rol = computed(() => this._usuario()?.rol);
  readonly estaAutenticado = computed(() => Boolean(this._token() && this._usuario()));

  /** Mensaje que se muestra en el inicio de sesión (sesión vencida o cerrada). */
  readonly aviso = signal<AvisoSesion | null>(this.inicial.aviso);

  iniciarSesion(email: string, password: string): Observable<Usuario> {
    return this.api.crear<RespuestaLogin>('/auth/login', { email, password }).pipe(
      map(({ access_token, user }) => {
        // Un cliente puede iniciar sesión en el servicio, pero no usar el panel.
        if (!puedeEntrarAlPanel(user.rol)) {
          throw new ErrorApi(
            'permiso',
            'Esta cuenta es de cliente y no tiene acceso al panel. Usa el portal del cliente.',
            403,
            null,
          );
        }
        almacen.guardar(access_token, user);
        this._token.set(access_token);
        this._usuario.set(user);
        this.aviso.set(null);
        return user;
      }),
    );
  }

  /** Al cerrar sesión se sale de inmediato de la pantalla protegida. */
  salir(): void {
    this.limpiar();
    this.aviso.set({ tono: 'info', texto: 'Cerraste sesión.' });
    void this.router.navigate(['/entrar']);
  }

  /** El servicio respondió 401: la credencial ya no vale. */
  expirar(): void {
    if (!this._token()) return;
    const volver = this.router.url;
    this.limpiar();
    this.aviso.set(EXPIRADA);
    void this.router.navigate(['/entrar'], { queryParams: { volver } });
  }

  private limpiar(): void {
    almacen.borrar();
    this._token.set(null);
    this._usuario.set(null);
  }
}