import { useEffect, useRef } from 'react';
import type { OpcionMenu } from './menu';

export function AyudaAtajos({ opciones, onCerrar }: { opciones: OpcionMenu[]; onCerrar: () => void }) {
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    boton.current?.focus();
    function alPresionar(e: KeyboardEvent) {
      if (e.key === 'Escape') onCerrar();
    }
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [onCerrar]);

  return (
    <div className="gc-dialogo__fondo" onClick={onCerrar}>
      <div className="gc-dialogo" role="dialog" aria-modal="true" aria-labelledby="titulo-atajos" onClick={(e) => e.stopPropagation()}>
        <h2 id="titulo-atajos">Atajos de teclado</h2>
        <table className="pa-tabla pa-tabla--compacta">
          <tbody>
            {opciones.map((o) => (
              <tr key={o.modulo}>
                <td>
                  <kbd>g</kbd> <kbd>{o.atajo}</kbd>
                </td>
                <td>Ir a {o.texto}</td>
              </tr>
            ))}
            <tr>
              <td>
                <kbd>/</kbd>
              </td>
              <td>Ir al buscador de la pantalla</td>
            </tr>
            <tr>
              <td>
                <kbd>?</kbd>
              </td>
              <td>Mostrar u ocultar esta ayuda</td>
            </tr>
            <tr>
              <td>
                <kbd>Esc</kbd>
              </td>
              <td>Cerrar ventanas</td>
            </tr>
          </tbody>
        </table>
        <div className="gc-dialogo__acciones">
          <button ref={boton} type="button" className="gc-boton" onClick={onCerrar}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}