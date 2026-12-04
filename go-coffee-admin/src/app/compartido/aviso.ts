import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-aviso',
  template: `
    <div class="gc-aviso gc-aviso--{{ tono() }}" [attr.role]="tono() === 'error' ? 'alert' : 'status'">
      <div><ng-content /></div>
      @if (cerrable()) {
        <button type="button" class="gc-aviso__cerrar" aria-label="Cerrar aviso" (click)="cerrar.emit()">×</button>
      }
    </div>
  `,
})
export class Aviso {
  readonly tono = input<'exito' | 'error' | 'info' | 'advertencia'>('info');
  readonly cerrable = input(false);
  readonly cerrar = output();
}