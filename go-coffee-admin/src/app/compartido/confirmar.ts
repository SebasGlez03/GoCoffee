import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';

/** Confirmacion explícita antes de una operación que no se puede deshacer */
@Component({
  selector: 'app-confirmar',
  host: { '(document:keydown.escape)': 'cancelar.emit()' },
  template: `
    <div class="gc-dialogo__fondo" (click)="cancelar.emit()">
      <div
        class="gc-dialogo"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="titulo-confirmar"
        (click)="$event.stopPropagation()"
      >
        <h2 id="titulo-confirmar">{{ titulo() }}</h2>
        <div class="gc-dialogo__cuerpo"><ng-content /></div>
        <div class="gc-dialogo__acciones">
          <button #volver type="button" class="gc-boton gc-boton--secundario" [disabled]="ocupado()" (click)="cancelar.emit()">
            Volver
          </button>
          <button
            type="button"
            class="gc-boton"
            [class.gc-boton--peligro]="peligro()"
            [disabled]="ocupado()"
            (click)="confirmar.emit()"
          >
            {{ ocupado() ? 'Procesando…' : textoConfirmar() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class Confirmar {
  readonly titulo = input.required<string>();
  readonly textoConfirmar = input('Confirmar');
  readonly peligro = input(false);
  readonly ocupado = input(false);
  readonly confirmar = output();
  readonly cancelar = output();

  private readonly volver = viewChild.required<ElementRef<HTMLButtonElement>>('volver');

  constructor() {
    afterNextRender(() => this.volver().nativeElement.focus());
  }
}