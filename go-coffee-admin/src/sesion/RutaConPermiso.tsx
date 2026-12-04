import { Outlet } from 'react-router';
import { SinPermiso } from '../compartido/componentes/SinPermiso';
import { puede, type Modulo } from './permisos';
import { useSesion } from './SesionContext';

/** Si el rol no tiene ese módulo (por ejemplo, escribió la dirección a mano), se le avisa. */
export function RutaConPermiso({ modulo }: { modulo: Modulo }) {
  const { usuario } = useSesion();
  if (!puede(usuario?.rol, modulo)) return <SinPermiso />;
  return <Outlet />;
}