import { Etiqueta } from '../compartido/componentes/Etiqueta';
import { fecha, moneda } from '../compartido/formato';
import type { SolicitudCambioPlan } from '../compartido/tipos';
import { estadoSolicitud } from './reglasCambio';

/** Historial de solicitudes de cambio de plan de una suscripción. */
export function HistorialCambios({ solicitudes }: { solicitudes: SolicitudCambioPlan[] }) {
  return (
    <ul className="gc-historial">
      {solicitudes.map((s) => {
        const estado = estadoSolicitud(s);
        return (
          <li key={s.idSolicitud} className="gc-historial__elemento">
            <div className="gc-historial__principal">
              <p className="gc-historial__titulo">
                {s.nombreAnterior ?? s.planAnterior.nombre} → <strong>{s.nombreNuevo ?? s.planNuevo.nombre}</strong>
              </p>
              <p className="gc-texto-suave">
                {s.precioNuevo !== null && <>Nuevo precio {moneda(s.precioNuevo)} por entrega · </>}
                Desde el ciclo #{s.numCicloAplicacion} ({fecha(s.fechaNuevoCiclo)}) · Solicitado el{' '}
                {fecha(s.fechaSolicitud)}
              </p>
            </div>
            <div className="gc-historial__lateral">
              <Etiqueta tono={estado.tono}>{estado.texto}</Etiqueta>
            </div>
          </li>
        );
      })}
    </ul>
  );
}