import { Injectable, signal } from '@angular/core';

export interface AvisoPanel {
  tono: 'exito' | 'error' | 'info' | 'advertencia';
  texto: string;
}

@Injectable({ providedIn: 'root' })
export class Avisos {
  private readonly pendiente = signal<AvisoPanel | null>(null);

  mostrar(texto: string, tono: AvisoPanel['tono'] = 'exito') {
    this.pendiente.set({ texto, tono });
  }

  tomar(): AvisoPanel | null {
    const aviso = this.pendiente();
    this.pendiente.set(null);
    return aviso;
  }
}
