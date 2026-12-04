import { Link } from 'react-router';

/** Se muestra si un rol entra a un módulo que no le correspondee */
export function SinPermiso() {
  return (
    <div className="pa-pagina">
      <div className="gc-estado-pantalla gc-estado-pantalla--404">
        <span className="gc-estado-pantalla__codigo" aria-hidden="true">
          🔒
        </span>
        <h1>No tienes acceso a esta sección</h1>
        <p>Tu rol no incluye este módulo. Si lo necesitas, pídeselo a un administrador.</p>
        <Link className="gc-boton" to="/tablero">
          Ir al tablero
        </Link>
      </div>
    </div>
  );
}