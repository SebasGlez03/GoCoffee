import { EncabezadoPagina } from '../compartido/componentes/EncabezadoPagina';
import { EstadoVacio } from '../compartido/componentes/EstadoVacio';

export function PaginaPendiente({ titulo }: { titulo: string }) {
  return (
    <div className="pa-pagina">
      <EncabezadoPagina titulo={titulo} />
      <EstadoVacio icono="🛠️" titulo="Módulo en construcción">
        Este módulo todavía no está disponible.
      </EstadoVacio>
    </div>
  );
}