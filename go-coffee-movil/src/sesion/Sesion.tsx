import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ErrorApi, registrarAlExpirarSesion } from '../compartido/api/cliente';
import { almacen, tokenVencido } from '../compartido/api/token';
import type { CredencialesCuerpo, Usuario } from '../compartido/tipos';
import { iniciarSesion } from './sesion.servicio';

type Estado = 'cargando' | 'sin-sesion' | 'con-sesion';

interface ValorSesion {
  estado: Estado;
  usuario: Usuario | null;
  aviso: string | null;
  entrar(credenciales: CredencialesCuerpo): Promise<void>;
  salir(aviso?: string): Promise<void>;
}

const ContextoSesion = createContext<ValorSesion | null>(null);

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>('cargando');
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const salir = useCallback(async (mensaje?: string) => {
    await almacen.borrar();
    setUsuario(null);
    setAviso(mensaje ?? null);
    setEstado('sin-sesion');
  }, []);

  useEffect(() => {
    void (async () => {
      await almacen.cargar();
      const token = almacen.leerToken();
      const guardado = almacen.leerUsuario();
      if (token && guardado && !tokenVencido(token)) {
        try {
          setUsuario(JSON.parse(guardado) as Usuario);
          setEstado('con-sesion');
          return;
        } catch {
          // Datos dañados: se pide iniciar sesión otra vez.
        }
      }
      await almacen.borrar();
      setEstado('sin-sesion');
    })();
  }, []);

  useEffect(() => {
    registrarAlExpirarSesion(() => void salir('Tu sesión expiró. Vuelve a iniciar sesión.'));
    return () => registrarAlExpirarSesion(null);
  }, [salir]);

  const entrar = useCallback(async (credenciales: CredencialesCuerpo) => {
    const respuesta = await iniciarSesion(credenciales);
    if (respuesta.user.rol !== 'CLIENTE') {
      throw new ErrorApi(
        'permiso',
        'Esta app es para clientes. El personal de GoCoffee usa el panel administrativo.',
        403,
        null,
      );
    }
    await almacen.guardar(respuesta.access_token, respuesta.user);
    setUsuario(respuesta.user);
    setAviso(null);
    setEstado('con-sesion');
  }, []);

  const valor = useMemo(() => ({ estado, usuario, aviso, entrar, salir }), [estado, usuario, aviso, entrar, salir]);
  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export function useSesion() {
  const valor = useContext(ContextoSesion);
  if (!valor) throw new Error('useSesion debe usarse dentro de ProveedorSesion');
  return valor;
}
