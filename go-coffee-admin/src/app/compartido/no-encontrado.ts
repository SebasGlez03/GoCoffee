import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Para direcciones o identificadores que no existen. */
@Component({
  selector: 'app-no-encontrado',
  imports: [RouterLink],
  template: `
    <div class="pa-pagina">
      <div class="gc-estado-pantalla gc-estado-pantalla--404">
        <span class="gc-estado-pantalla__codigo" aria-hidden="true">404</span>
        <h1>{{ titulo() }}</h1>
        <p>{{ mensaje() }}</p>
        <a class="gc-boton" [routerLink]="enlace()">{{ textoEnlace() }}</a>
      </div>
    </div>
  `,
})
export class NoEncontrado {
  readonly titulo = input('Esta página no existe');
  readonly mensaje = input('Revisa la dirección o vuelve al tablero.');
  readonly enlace = input('/tablero');
  readonly textoEnlace = input('Ir al tablero');
}