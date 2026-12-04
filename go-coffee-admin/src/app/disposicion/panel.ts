import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { NOMBRE_ROL, puede } from '../sesion/permisos';
import { Sesion } from '../sesion/sesion';
import { MENU } from './menu';

function escribiendo(elemento: EventTarget | null): boolean {
  return (
    elemento instanceof HTMLElement &&
    (elemento.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(elemento.tagName))
  );
}

/** Estructura común del panel: menú lateral y la pantalla de la ruta activa. */
@Component({
  selector: 'app-panel',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './panel.html',
  host: { '(document:keydown)': 'alPresionarTecla($event)' },
})
export class Panel {
  protected readonly sesion = inject(Sesion);
  protected readonly nombreRol = NOMBRE_ROL;
  protected readonly menuAbierto = signal(false);

  /** Solo se muestran las opciones que le corresponden al rol. */
  protected readonly opciones = computed(() => MENU.filter((o) => puede(this.sesion.rol(), o.modulo)));

  constructor() {
    // En pantallas chicas el menú se cierra al cambiar de pantalla.
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuAbierto.set(false));
  }

  /** "/" lleva al buscador de la pantalla, si tiene uno. */
  protected alPresionarTecla(evento: KeyboardEvent): void {
    if (evento.key !== '/' || evento.ctrlKey || evento.metaKey || escribiendo(evento.target)) return;
    const buscador = document.querySelector<HTMLInputElement>('[data-buscador]');
    if (buscador) {
      evento.preventDefault();
      buscador.focus();
      buscador.select();
    }
  }
}