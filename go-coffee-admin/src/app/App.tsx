import { Navigate, Route, Routes } from 'react-router';
import { NoEncontrado } from '../compartido/componentes/NoEncontrado';
import { PaginaEntrar } from '../sesion/PaginaEntrar';
import { RutaConPermiso } from '../sesion/RutaConPermiso';
import { RutaProtegida } from '../sesion/RutaProtegida';
import { Layout } from './Layout';
import { PaginaPendiente } from './PaginaPendiente';

/** Mapa de pantallas del panel administrativo. */
export default function App() {
  return (
    <Routes>
      <Route path="entrar" element={<PaginaEntrar />} />

      {/* Todo lo demás requiere sesión de ADMINISTRADOR u OPERADOR */}
      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/tablero" replace />} />

          <Route element={<RutaConPermiso modulo="tablero" />}>
            <Route path="tablero" element={<PaginaPendiente titulo="Tablero" />} />
          </Route>
          <Route element={<RutaConPermiso modulo="planes" />}>
            <Route path="planes" element={<PaginaPendiente titulo="Planes" />} />
          </Route>
          <Route element={<RutaConPermiso modulo="suscripciones" />}>
            <Route path="suscripciones" element={<PaginaPendiente titulo="Suscripciones" />} />
          </Route>
          <Route element={<RutaConPermiso modulo="entregas" />}>
            <Route path="entregas" element={<PaginaPendiente titulo="Entregas y armado" />} />
          </Route>
          <Route element={<RutaConPermiso modulo="cobros" />}>
            <Route path="cobros" element={<PaginaPendiente titulo="Cobros" />} />
          </Route>
          <Route element={<RutaConPermiso modulo="cambiosPlan" />}>
            <Route path="cambios-plan" element={<PaginaPendiente titulo="Cambios de plan" />} />
          </Route>

          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Route>
    </Routes>
  );
}