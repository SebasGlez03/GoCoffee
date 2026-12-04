import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Se muestra si un rol entra a un modulo que no le corresponde */
@Component({
  selector: 'app-sin-permiso',
  imports: [RouterLink],
  template: `
    <div class="pa-pagina">
      <div class="gc-estado-pantalla gc-estado-pantalla--404">
        <span class="gc-estado-pantalla__codigo" aria-hidden="true">🔒</span>
        <h1>No tienes acceso a esta sección</h1>
        <p>Tu rol no incluye este módulo. Si lo necesitas, pídeselo a un administrador.</p>
        <a class="gc-boton" routerLink="/tablero">Ir al tablero</a>
      </div>
    </div>
  `,
})
export class SinPermiso {}