import { Component, input } from '@angular/core';

@Component({
  selector: 'app-cargando',
  template: `
    <div class="gc-estado-pantalla gc-estado-pantalla--cargando" role="status" aria-live="polite">
      <span class="gc-rueda" aria-hidden="true"></span>
      <p>{{ texto() }}</p>
    </div>
  `,
})
export class Cargando {
  readonly texto = input('Cargando…');
}