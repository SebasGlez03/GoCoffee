import { Link } from 'react-router';

/** Pantalla para direcciones o identificadores que no existen */
export function NoEncontrado({
  titulo = 'Esta página no existe',
  mensaje = 'Revisa la dirección o vuelve al tablero.',
  enlace = { a: '/tablero', texto: 'Ir al tablero' },
}: {
  titulo?: string;
  mensaje?: string;
  enlace?: { a: string; texto: string };
}) {
  return (
    <div className="pa-pagina">
      <div className="gc-estado-pantalla gc-estado-pantalla--404">
        <span className="gc-estado-pantalla__codigo" aria-hidden="true">
          404
        </span>
        <h1>{titulo}</h1>
        <p>{mensaje}</p>
        <Link className="gc-boton" to={enlace.a}>
          {enlace.texto}
        </Link>
      </div>
    </div>
  );
}