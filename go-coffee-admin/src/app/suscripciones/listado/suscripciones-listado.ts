import { Component, computed, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Cargando } from '../../compartido/cargando';
import { EstadoVacio } from '../../compartido/estado-vacio';
import { MensajeError } from '../../compartido/mensaje-error';
import { Paginador } from '../../compartido/paginador';
import { recursoApi } from '../../nucleo/api';
import {
  NOMBRE_DIA,
  NOMBRE_ESTADO_ENTREGA,
  NOMBRE_ESTADO_SUSCRIPCION,
  NOMBRE_MOLIENDA,
  TONO_SUSCRIPCION,
  fechaCorta,
} from '../../nucleo/formato';
import { ESTADOS_SUSCRIPCION } from '../../nucleo/tipos';
import type { PaginaRespuesta, Plan, SuscripcionResumen } from '../../nucleo/tipos';

const POR_PAGINA = 20;

@Component({
  selector: 'app-suscripciones-listado',
  imports: [ReactiveFormsModule, RouterLink, Cargando, EstadoVacio, MensajeError, Paginador],
  templateUrl: './suscripciones-listado.html',
})
export class SuscripcionesListado {
  private readonly router = inject(Router);

  /** Filtros en la dirección: ?q=&estado=&planId=&pagina= */
  readonly q = input<string>();
  readonly estado = input<string>();
  readonly planId = input<string>();
  readonly pagina = input<string>();

  protected readonly estados = ESTADOS_SUSCRIPCION;
  protected readonly nombreEstado = NOMBRE_ESTADO_SUSCRIPCION;
  protected readonly tono = TONO_SUSCRIPCION;
  protected readonly nombreDia = NOMBRE_DIA;
  protected readonly nombreMolienda = NOMBRE_MOLIENDA;
  protected readonly nombreEntrega = NOMBRE_ESTADO_ENTREGA;
  protected readonly fechaCorta = fechaCorta;

  protected readonly estadoElegido = computed(() => ESTADOS_SUSCRIPCION.find((e) => e === this.estado()) ?? '');
  protected readonly planElegido = computed(() => (/^\d+$/.test(this.planId() ?? '') ? this.planId()! : ''));
  protected readonly paginaActual = computed(() => Math.max(1, Number(this.pagina()) || 1));
  protected readonly hayFiltros = computed(() => !!this.q()?.trim() || !!this.estadoElegido() || !!this.planElegido());

  protected readonly buscador = new FormControl('', { nonNullable: true });

  /** Para el filtro se ofrecen los planes que no fueron reemplazados; el servicio incluye sus versiones anteriores. */
  private readonly planes = recursoApi<Plan[]>(() => '/planes');
  protected readonly opcionesPlan = computed(() =>
    this.planes.hasValue()
      ? this.planes
          .value()
          .filter((p) => p.estado !== 'OBSOLETO')
          .sort((a, b) => a.nombre.localeCompare(b.nombre))
      : [],
  );

  protected readonly resultado = recursoApi<PaginaRespuesta<SuscripcionResumen>>(
    () => '/administracion/suscripciones',
    () => ({
      q: this.q()?.trim(),
      estado: this.estadoElegido(),
      planId: this.planElegido(),
      pagina: this.paginaActual(),
      porPagina: POR_PAGINA,
    }),
  );

  constructor() {
    effect(() => {
      const texto = this.q() ?? '';
      if (texto !== this.buscador.value) this.buscador.setValue(texto, { emitEvent: false });
    });

    this.buscador.valueChanges
      .pipe(
        map((texto) => texto.trim()),
        debounceTime(350),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((texto) => this.filtrar({ q: texto || null }));
  }

  /** Cambiar un filtro regresa a la primera página. */
  protected filtrar(cambios: Record<string, string | null>) {
    void this.router.navigate([], {
      queryParams: { ...cambios, pagina: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected irAPagina(pagina: number) {
    void this.router.navigate([], { queryParams: { pagina: pagina > 1 ? pagina : null }, queryParamsHandling: 'merge' });
  }

  protected limpiarFiltros() {
    this.buscador.setValue('', { emitEvent: false });
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }
}
