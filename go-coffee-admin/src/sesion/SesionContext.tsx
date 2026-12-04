import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ROLES } from '@contrato';
import { registrarAlExpirarSesion } from '../compartido/api/cliente';
import { ErrorApi } from '../compartido/api/errores';
import { almacen, tokenVencido } from '../compartido/api/token';
import type { CredencialesCuerpo, Usuario } from '../compartido/tipos';
import { puedeEntrarAlPanel } from './permisos';
import * as servicio from './sesion.servicio';

export interface AvisoSesion {
  tono: 'info' | 'advertencia';
  texto: string;
}

const EXPIRADA: AvisoSesion = {
  tono: 'advertencia',
  texto: 'Tu sesión expiró. Vuelve a iniciar sesión para continuar.',
};

interface ValorSesion {
  usuario: Usuario | null;
  /** Mensaje para mostrar en el inicio de sesión (sesión vencida o cerrada). */
  aviso: AvisoSesion | null;
  descartarAviso: () => void;
  entrar: (credenciales: CredencialesCuerpo) => Promise<void>;
  salir: () => void;
}

const SesionContext = createContext<ValorSesion | null>(null);

function esUsuario(valor: unknown): valor is Usuario {
  if (typeof valor !== 'object' || valor === null) return false;
  const v = valor as Record<string, unknown>;
  return (
    typeof v.idUsuario === 'number' &&
    typeof v.email === 'string' &&
    ROLES.some((rol) => rol === v.rol)
  );
}

/** Lee la sesión guardada, la descarta si venció o si el rol no es del panel. */
function leerSesionGuardada(): { usuario: Usuario | null; aviso: AvisoSesion | null } {
  const token = almacen.leerToken();
  const guardado = almacen.leerUsuario();
  if (!token || !guardado) {
    almacen.borrar();
    return { usuario: null, aviso: null };
  }
  if (tokenVencido(token)) {
    almacen.borrar();
    return { usuario: null, aviso: EXPIRADA };
  }
  try {
    const usuario: unknown = JSON.parse(guardado);
    if (esUsuario(usuario) && puedeEntrarAlPanel(usuario.rol)) return { usuario, aviso: null };
  } catch {
    // dato dañado, se descarta abajo
  }
  almacen.borrar();
  return { usuario: null, aviso: null };
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const navegar = useNavigate();
  const [inicial] = useState(leerSesionGuardada);
  const [usuario, setUsuario] = useState<Usuario | null>(inicial.usuario);
  const [aviso, setAviso] = useState<AvisoSesion | null>(inicial.aviso);

  useEffect(() => {
    registrarAlExpirarSesion(() => {
      almacen.borrar();
      setUsuario(null);
      setAviso(EXPIRADA);
      const desde = window.location.pathname + window.location.search;
      navegar('/entrar', { replace: true, state: { desde } });
    });
    return () => registrarAlExpirarSesion(null);
  }, [navegar]);

  const entrar = useCallback(async (credenciales: CredencialesCuerpo) => {
    const { access_token, user } = await servicio.iniciarSesion(credenciales);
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
    setUsuario(user);
    setAviso(null);
  }, []);

  // Al cerrar sesión se sale de inmediato de la pantalla protegida.
  const salir = useCallback(() => {
    almacen.borrar();
    setUsuario(null);
    setAviso({ tono: 'info', texto: 'Cerraste sesión.' });
    navegar('/entrar', { replace: true });
  }, [navegar]);

  return (
    <SesionContext
      value={{
        usuario,
        aviso,
        descartarAviso: () => setAviso(null),
        entrar,
        salir,
      }}
    >
      {children}
    </SesionContext>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error('useSesion() tiene que usarse dentro de <ProveedorSesion>');
  return valor;
}