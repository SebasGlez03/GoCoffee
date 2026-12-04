import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Aviso } from '../../compartido/aviso';
import { Avisos, AvisoPanel } from '../../compartido/avisos';
import { Cargando } from '../../compartido/cargando';
import { Confirmar } from '../../compartido/confirmar';
import { EstadoVacio } from '../../compartido/estado-vacio';
import { MensajeError } from '../../compartido/mensaje-error';
import { aErrorApi } from '../../nucleo/errores';
import { NOMBRE_ESTADO_PLAN, NOMBRE_FRECUENCIA, TONO_PLAN, moneda } from '../../nucleo/formato';
import { ESTADOS_PLAN, FRECUENCIAS_ENTREGA } from '../../nucleo/tipos';
import type { PlanAdministracion } from '../../nucleo/tipos';
import { PlanesServicio, listaPlanes } from '../planes.servicio';

const ORDEN_ESTADO = ['ACTUAL', 'INACTIVO', 'OBSOLETO'];

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

@Component({
  selector: 'app-planes-listado',
  imports: [ReactiveFormsModule, RouterLink, Aviso, Cargando, Confirmar, EstadoVacio, MensajeError],
  templateUrl: './planes-listado.html',
})
export class PlanesListado {
  private readonly router = inject(Router);
  private readonly servicio = inject(PlanesServicio);

  /** Filtros en la dirección (?q=&estado=&frecuencia=) para poder compartirlos y volver a ellos. */
  readonly q = input<string>();
  readonly estado = input<string>();
  readonly frecuencia = input<string>();

  protected readonly planes = listaPlanes();
  protected readonly buscador = new FormControl('', { nonNullable: true });
  protected readonly aviso = signal<AvisoPanel | null>(inject(Avisos).tomar());
  protected readonly planARetirar = signal<PlanAdministracion | null>(null);
  protected readonly retirando = signal(false);

  protected readonly estados = ESTADOS_PLAN;
  protected readonly frecuencias = FRECUENCIAS_ENTREGA;
  protected readonly nombreEstado = NOMBRE_ESTADO_PLAN;
  protected readonly nombreFrecuencia = NOMBRE_FRECUENCIA;
  protected readonly tono = TONO_PLAN;
  protected readonly moneda = moneda;

  protected readonly estadoElegido = computed(() =>
    ESTADOS_PLAN.find((e) => e === this.estado()) ?? '',
  );
  protected readonly frecuenciaElegida = computed(() =>
    FRECUENCIAS_ENTREGA.find((f) => f === this.frecuencia()) ?? '',
  );
  protected readonly hayFiltros = computed(
    () => !!this.q()?.trim() || !!this.estadoElegido() || !!this.frecuenciaElegida(),
  );

  protected readonly visibles = computed(() => {
    if (!this.planes.hasValue()) return [];
    const texto = normalizar(this.q() ?? '');
    const estado = this.estadoElegido();
    const frecuencia = this.frecuenciaElegida();
    return this.planes
      .value()
      .filter(
        (p) =>
          (!texto || normalizar(p.nombre).includes(texto) || String(p.idPlan) === texto) &&
          (!estado || p.estado === estado) &&
          (!frecuencia || p.frecuenciaEntrega === frecuencia),
      )
      .sort(
        (a, b) =>
          ORDEN_ESTADO.indexOf(a.estado) - ORDEN_ESTADO.indexOf(b.estado) ||
          a.nombre.localeCompare(b.nombre) ||
          b.idPlan - a.idPlan,
      );
  });

  constructor() {
    effect(() => {
      const texto = this.q() ?? '';
      if (texto !== this.buscador.value) this.buscador.setValue(texto, { emitEvent: false });
    });

    this.buscador.valueChanges
      .pipe(
        map((texto) => texto.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((texto) => this.filtrar({ q: texto || null }));
  }

  protected filtrar(cambios: Record<string, string | null>) {
    void this.router.navigate([], { queryParams: cambios, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected limpiarFiltros() {
    this.buscador.setValue('', { emitEvent: false });
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected confirmarRetiro() {
    const plan = this.planARetirar();
    if (!plan) return;
    this.retirando.set(true);
    this.servicio.retirar(plan.idPlan).subscribe({
      next: () => {
        this.aviso.set({ tono: 'exito', texto: `Se retiró "${plan.nombre}". Ya no aparece en el catálogo.` });
        this.cerrarRetiro();
        this.planes.reload();
      },
      error: (error: unknown) => {
        this.aviso.set({ tono: 'error', texto: aErrorApi(error).message });
        this.cerrarRetiro();
        this.planes.reload();
      },
    });
  }

  protected cerrarRetiro() {
    this.retirando.set(false);
    this.planARetirar.set(null);
  }
}
