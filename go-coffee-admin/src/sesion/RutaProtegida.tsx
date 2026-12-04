import { Navigate, Outlet, useLocation } from 'react-router';
import { useSesion } from './SesionContext';

/**
 * Ninguna pantalla del panel se ve sin tener una sesion, manda al inicio de sesion
 * y recuerda a dónde iba el usuario para regresarlo después.
 */
export function RutaProtegida() {
  const { usuario } = useSesion();
  const ubicacion = useLocation();

  if (!usuario) {
    return <Navigate to="/entrar" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />;
  }
  return <Outlet />;
}