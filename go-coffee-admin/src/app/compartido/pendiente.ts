import { Component, input } from '@angular/core';
import { EstadoVacio } from './estado-vacio';

@Component({
  selector: 'app-pendiente',
  imports: [EstadoVacio],
  template: `
    <div class="pa-pagina">
      <header class="gc-pagina__encabezado"><h1>{{ titulo() }}</h1></header>
      <app-estado-vacio icono="🛠️" titulo="Módulo en construcción">
        Este módulo todavía no está disponible.
      </app-estado-vacio>
    </div>
  `,
})
export class Pendiente {
  readonly titulo = input('');
}