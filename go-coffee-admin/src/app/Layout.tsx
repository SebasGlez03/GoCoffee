import { useCallback, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { NOMBRE_ROL, puede } from '../sesion/permisos';
import { useSesion } from '../sesion/SesionContext';
import { AyudaAtajos } from './AyudaAtajos';
import { MENU } from './menu';
import { useAtajos } from './useAtajos';

/** Estructura común del panel: menú lateral + contenido de la pantalla. */
export function Layout() {
  const { usuario, salir } = useSesion();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [ayuda, setAyuda] = useState(false);
  const { pathname } = useLocation();
  const [rutaAnterior, setRutaAnterior] = useState(pathname);

  // Al navegar se cierra el menú en pantallas chicas.
  if (rutaAnterior !== pathname) {
    setRutaAnterior(pathname);
    setMenuAbierto(false);
  }

  // Solo se muestran las opciones que le corresponden al rol.
  const opciones = useMemo(() => MENU.filter((o) => puede(usuario?.rol, o.modulo)), [usuario?.rol]);
  const alternarAyuda = useCallback(() => setAyuda((a) => !a), []);
  useAtajos(opciones, alternarAyuda);

  if (!usuario) return null;

  return (
    <div className={`pa-disposicion${menuAbierto ? ' pa-disposicion--menu-abierto' : ''}`}>
      <a className="pa-saltar" href="#contenido">
        Saltar al contenido
      </a>

      <aside className="pa-lateral">
        <div className="pa-lateral__cabecera">
          <span className="pa-marca">☕ GO_COFFEE</span>
          <span className="pa-lateral__subtitulo">Panel administrativo</span>
          <button
            type="button"
            className="pa-lateral__menu"
            aria-expanded={menuAbierto}
            aria-controls="pa-navegacion"
            onClick={() => setMenuAbierto((a) => !a)}
          >
            <span aria-hidden="true">{menuAbierto ? '✕' : '☰'}</span>
            <span className="gc-oculto">{menuAbierto ? 'Cerrar menú' : 'Abrir menú'}</span>
          </button>
        </div>

        <div className="pa-lateral__cuerpo" id="pa-navegacion">
          <nav aria-label="Módulos">
            <ul className="pa-nav">
              {opciones.map((o) => (
                <li key={o.modulo}>
                  <NavLink to={o.ruta} className={({ isActive }) => `pa-nav__enlace${isActive ? ' pa-nav__enlace--activo' : ''}`}>
                    <span className="pa-nav__icono" aria-hidden="true">
                      {o.icono}
                    </span>
                    <span className="pa-nav__texto">{o.texto}</span>
                    <kbd className="pa-nav__atajo" aria-label={`Atajo g ${o.atajo}`}>
                      g {o.atajo}
                    </kbd>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="pa-lateral__pie">
            <button type="button" className="pa-lateral__ayuda" onClick={alternarAyuda}>
              <kbd>?</kbd> Atajos de teclado
            </button>
            <div className="pa-usuario">
              <span className="pa-usuario__correo" title={usuario.email}>
                {usuario.email}
              </span>
              <span className="pa-usuario__rol">{NOMBRE_ROL[usuario.rol]}</span>
            </div>
            <button type="button" className="gc-boton gc-boton--claro gc-boton--bloque" onClick={salir}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      <main className="pa-contenido" id="contenido" tabIndex={-1}>
        <Outlet />
      </main>

      {ayuda && <AyudaAtajos opciones={opciones} onCerrar={() => setAyuda(false)} />}
    </div>
  );
}