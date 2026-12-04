import { Component, computed, input, output } from '@angular/core';
import { aErrorApi } from '../nucleo/errores';

@Component({
  selector: 'app-mensaje-error',
  template: `
    <div class="gc-estado-pantalla gc-estado-pantalla--error" role="alert">
      <span class="gc-estado-pantalla__icono" aria-hidden="true">{{ sinConexion() ? '📡' : '⚠️' }}</span>
      <h2>{{ sinConexion() ? 'Sin conexión con el servicio' : 'No se pudo cargar la información' }}</h2>
      <p>{{ errorApi().message }}</p>
      <button type="button" class="gc-boton" (click)="reintentar.emit()">Intentar de nuevo</button>
    </div>
  `,
})
export class MensajeError {
  readonly error = input.required<unknown>();
  readonly reintentar = output();
  protected readonly errorApi = computed(() => aErrorApi(this.error()));
  protected readonly sinConexion = computed(() => this.errorApi().tipo === 'sin-conexion');
}