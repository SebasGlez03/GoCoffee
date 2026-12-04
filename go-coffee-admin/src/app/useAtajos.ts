import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import type { OpcionMenu } from './menu';

function escribiendo(elemento: EventTarget | null): boolean {
  if (!(elemento instanceof HTMLElement)) return false;
  return (
    elemento.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(elemento.tagName)
  );
}

// LA IA NOS AYUDO CON ESTO...
/**
 * Atajos de teclado del panel (no funcionan mientras se escribe en un campo):
 *   g + letra  → ir a un módulo (g t tablero, g p planes, …)
 *   /          → ir al buscador de la pantalla (si tiene)
 *   ?          → mostrar u ocultar la ayuda de atajos
 */
export function useAtajos(opciones: OpcionMenu[], alternarAyuda: () => void) {
  const navegar = useNavigate();
  const esperandoLetra = useRef<number | null>(null);

  useEffect(() => {
    function alPresionar(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || escribiendo(e.target)) return;

      if (esperandoLetra.current !== null) {
        window.clearTimeout(esperandoLetra.current);
        esperandoLetra.current = null;
        const destino = opciones.find((o) => o.atajo === e.key.toLowerCase());
        if (destino) {
          e.preventDefault();
          navegar(destino.ruta);
        }
        return;
      }

      if (e.key === 'g') {
        esperandoLetra.current = window.setTimeout(() => (esperandoLetra.current = null), 1500);
      } else if (e.key === '?') {
        e.preventDefault();
        alternarAyuda();
      } else if (e.key === '/') {
        const buscador = document.querySelector<HTMLInputElement>('[data-buscador]');
        if (buscador) {
          e.preventDefault();
          buscador.focus();
          buscador.select();
        }
      }
    }
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [opciones, navegar, alternarAyuda]);
}