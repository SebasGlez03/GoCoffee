import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cargando } from '../compartido/cargando';
import { MensajeError } from '../compartido/mensaje-error';
import { recursoApi } from '../nucleo/api';
import { fechaCorta, moneda } from '../nucleo/formato';
import type { Tablero as DatosTablero } from '../nucleo/tipos';
import { puede } from '../sesion/permisos';
import { Sesion } from '../sesion/sesion';

const formatoDia = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });

@Component({
  selector: 'app-tablero',
  imports: [RouterLink, Cargando, MensajeError],
  templateUrl: './tablero.html',
})
export class Tablero {
  private readonly rol = inject(Sesion).rol;

  protected readonly datos = recursoApi<DatosTablero>(() => '/administracion/tablero');
  protected readonly verCobros = computed(() => puede(this.rol(), 'cobros'));
  protected readonly verCambios = computed(() => puede(this.rol(), 'cambiosPlan'));

  protected readonly maximoDia = computed(() =>
    Math.max(1, ...(this.datos.hasValue() ? this.datos.value().proximosDias.map((d) => d.programadas) : [])),
  );
  protected readonly maximoPlan = computed(() =>
    Math.max(1, ...(this.datos.hasValue() ? this.datos.value().planesActivos.map((p) => p.ingresoMensual) : [])),
  );

  protected readonly moneda = moneda;
  protected readonly fechaCorta = fechaCorta;
  protected readonly etiquetaDia = (iso: string) => formatoDia.format(new Date(iso)).replace('.', '');
  protected readonly porcentaje = (valor: number, maximo: number) => `${Math.round((valor / maximo) * 100)}%`;
}
