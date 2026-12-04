import { Component, computed, input, output } from '@angular/core';

/** Navegación entre páginas de un listado. */
@Component({
  selector: 'app-paginador',
  template: `
    <nav class="pa-paginador" aria-label="Páginas">
      <span class="pa-paginador__texto">
        {{ desde() }}–{{ hasta() }} de {{ total() }}
      </span>
      <div class="pa-paginador__botones">
        <button
          type="button"
          class="gc-boton gc-boton--secundario gc-boton--chico"
          [disabled]="pagina() <= 1"
          (click)="cambiar.emit(pagina() - 1)"
        >
          ← Anterior
        </button>
        <span aria-current="page">Página {{ pagina() }} de {{ totalPaginas() }}</span>
        <button
          type="button"
          class="gc-boton gc-boton--secundario gc-boton--chico"
          [disabled]="pagina() >= totalPaginas()"
          (click)="cambiar.emit(pagina() + 1)"
        >
          Siguiente →
        </button>
      </div>
    </nav>
  `,
})
export class Paginador {
  readonly pagina = input.required<number>();
  readonly porPagina = input.required<number>();
  readonly total = input.required<number>();
  readonly totalPaginas = input.required<number>();
  readonly cambiar = output<number>();

  protected readonly desde = computed(() => (this.total() === 0 ? 0 : (this.pagina() - 1) * this.porPagina() + 1));
  protected readonly hasta = computed(() => Math.min(this.pagina() * this.porPagina(), this.total()));
}
