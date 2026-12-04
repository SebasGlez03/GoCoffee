import { Component, input } from '@angular/core';

@Component({
  selector: 'app-estado-vacio',
  template: `
    <div class="gc-estado-pantalla gc-estado-pantalla--vacio">
      <span class="gc-estado-pantalla__icono" aria-hidden="true">{{ icono() }}</span>
      <h2>{{ titulo() }}</h2>
      <p><ng-content /></p>
      <ng-content select="[accion]" />
    </div>
  `,
})
export class EstadoVacio {
  readonly titulo = input.required<string>();
  readonly icono = input('📭');
}