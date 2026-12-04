import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Aviso } from '../compartido/aviso';
import { AvisoPanel } from '../compartido/avisos';
import { Cargando } from '../compartido/cargando';
import { Confirmar } from '../compartido/confirmar';
import { EstadoVacio } from '../compartido/estado-vacio';
import { MensajeError } from '../compartido/mensaje-error';
import { Api, recursoApi } from '../nucleo/api';
import { aErrorApi } from '../nucleo/errores';
import {
  ACCION_ESTADO_ENTREGA,
  NOMBRE_ESTADO_ENTREGA,
  NOMBRE_MOLIENDA,
  SIGUIENTE_ESTADO_ENTREGA,
  TONO_ENTREGA,
  esFechaIso,
  fechaLarga,
  hoy,
  sumarDias,
} from '../nucleo/formato';
import { ESTADOS_ENTREGA, ESTADOS_LOGISTICOS } from '../nucleo/tipos';
import type {
  CambioEstadoEntregasRespuesta,
  EntregaAdministracion,
  EstadoLogistico,
  ReporteArmado,
  ReporteGeneracion,
} from '../nucleo/tipos';

interface CambioPendiente {
  estado: EstadoLogistico;
  ids: number[];
}

const PASADO: Record<EstadoLogistico, [string, string]> = {
  ARMADA: ['armada', 'armadas'],
  ENVIADA: ['enviada', 'enviadas'],
  ENTREGADA: ['entregada', 'entregadas'],
};

@Component({
  selector: 'app-entregas',
  imports: [RouterLink, Aviso, Cargando, Confirmar, EstadoVacio, MensajeError],
  templateUrl: './entregas.html',
})
export class Entregas {
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  /** ?fecha=AAAA-MM-DD&estado= */
  readonly fecha = input<string>();
  readonly estado = input<string>();

  protected readonly dia = computed(() => (esFechaIso(this.fecha()) ? this.fecha()! : hoy()));
  protected readonly estadoElegido = computed(() => ESTADOS_ENTREGA.find((e) => e === this.estado()) ?? '');
  protected readonly esHoy = computed(() => this.dia() === hoy());

  protected readonly entregas = recursoApi<EntregaAdministracion[]>(
    () => '/administracion/entregas',
    () => ({ fecha: this.dia(), estado: this.estadoElegido() }),
  );
  protected readonly armado = recursoApi<ReporteArmado>(
    () => '/administracion/entregas/armado',
    () => ({ fecha: this.dia() }),
  );

  protected readonly seleccion = signal<ReadonlySet<number>>(new Set());
  protected readonly aviso = signal<AvisoPanel | null>(null);
  protected readonly rechazadas = signal<CambioEstadoEntregasRespuesta['rechazadas']>([]);
  protected readonly pendiente = signal<CambioPendiente | null>(null);
  protected readonly ocupado = signal(false);

  protected readonly generando = signal(false);
  protected readonly fechaCorte = signal(sumarDias(hoy(), 14));
  protected readonly reporte = signal<ReporteGeneracion | null>(null);
  protected readonly errorGeneracion = signal<string | null>(null);

  protected readonly lista = computed(() => (this.entregas.hasValue() ? this.entregas.value() : []));
  protected readonly seleccionadas = computed(() => this.lista().filter((e) => this.seleccion().has(e.idEntrega)));
  protected readonly todasSeleccionadas = computed(
    () => this.lista().length > 0 && this.seleccionadas().length === this.lista().length,
  );
  /** Cuántas de las seleccionadas pueden pasar a cada estado. */
  protected readonly aplicables = computed(() => {
    const cuenta: Record<EstadoLogistico, number> = { ARMADA: 0, ENVIADA: 0, ENTREGADA: 0 };
    for (const e of this.seleccionadas()) {
      const siguiente = SIGUIENTE_ESTADO_ENTREGA[e.estadoEntrega];
      if (siguiente) cuenta[siguiente] += 1;
    }
    return cuenta;
  });

  protected readonly estados = ESTADOS_ENTREGA;
  protected readonly logisticos = ESTADOS_LOGISTICOS;
  protected readonly nombreEstado = NOMBRE_ESTADO_ENTREGA;
  protected readonly tono = TONO_ENTREGA;
  protected readonly nombreMolienda = NOMBRE_MOLIENDA;
  protected readonly accion = ACCION_ESTADO_ENTREGA;
  protected readonly siguiente = SIGUIENTE_ESTADO_ENTREGA;
  protected readonly fechaLarga = fechaLarga;
  protected readonly minimoCorte = hoy();
  protected readonly maximoCorte = sumarDias(hoy(), 62);

  constructor() {
    effect(() => {
      this.dia();
      this.estadoElegido();
      this.seleccion.set(new Set());
    });
  }

  protected irA(cambios: Record<string, string | null>) {
    this.aviso.set(null);
    this.rechazadas.set([]);
    void this.router.navigate([], { queryParams: cambios, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected moverDia(dias: number) {
    this.irA({ fecha: sumarDias(this.dia(), dias) });
  }

  protected elegirDia(valor: string) {
    if (esFechaIso(valor)) this.irA({ fecha: valor });
  }

  protected alternar(id: number) {
    const nueva = new Set(this.seleccion());
    if (nueva.has(id)) nueva.delete(id);
    else nueva.add(id);
    this.seleccion.set(nueva);
  }

  protected alternarTodas() {
    this.seleccion.set(this.todasSeleccionadas() ? new Set() : new Set(this.lista().map((e) => e.idEntrega)));
  }

  protected pedirCambio(estado: EstadoLogistico, ids: number[]) {
    this.pendiente.set({ estado, ids });
  }

  protected pedirCambioSeleccion(estado: EstadoLogistico) {
    const ids = this.seleccionadas()
      .filter((e) => SIGUIENTE_ESTADO_ENTREGA[e.estadoEntrega] === estado)
      .map((e) => e.idEntrega);
    this.pedirCambio(estado, ids);
  }

  protected textoPendiente(cambio: CambioPendiente) {
    const [uno, varios] = PASADO[cambio.estado];
    return cambio.ids.length === 1 ? `la entrega #${cambio.ids[0]} como ${uno}` : `${cambio.ids.length} entregas como ${varios}`;
  }

  protected confirmarCambio() {
    const cambio = this.pendiente();
    if (!cambio) return;
    this.ocupado.set(true);
    const [uno, varios] = PASADO[cambio.estado];
    if (cambio.ids.length === 1) {
      const [id] = cambio.ids;
      this.api.modificar<EntregaAdministracion>(`/administracion/entregas/${id}/estado`, { estado: cambio.estado }).subscribe({
        next: () => this.terminarCambio({ tono: 'exito', texto: `La entrega #${id} quedó ${uno}.` }),
        error: (error: unknown) => this.terminarCambio({ tono: 'error', texto: aErrorApi(error).message }),
      });
      return;
    }
    this.api.modificar<CambioEstadoEntregasRespuesta>('/administracion/entregas/estado', cambio).subscribe({
      next: (r) => {
        const n = r.actualizadas.length;
        this.terminarCambio(
          n > 0
            ? {
                tono: r.rechazadas.length ? 'advertencia' : 'exito',
                texto: n === 1 ? `Se marcó 1 entrega como ${uno}.` : `Se marcaron ${n} entregas como ${varios}.`,
              }
            : { tono: 'error', texto: 'No se actualizó ninguna entrega:' },
          r.rechazadas,
        );
      },
      error: (error: unknown) => this.terminarCambio({ tono: 'error', texto: aErrorApi(error).message }),
    });
  }

  protected cancelarCambio() {
    if (!this.ocupado()) this.pendiente.set(null);
  }

  private terminarCambio(aviso: AvisoPanel, rechazadas: CambioEstadoEntregasRespuesta['rechazadas'] = []) {
    this.aviso.set(aviso);
    this.rechazadas.set(rechazadas);
    this.ocupado.set(false);
    this.pendiente.set(null);
    this.seleccion.set(new Set());
    this.entregas.reload();
    this.armado.reload();
  }

  protected abrirGeneracion() {
    this.reporte.set(null);
    this.errorGeneracion.set(null);
    this.generando.set(true);
  }

  protected generar() {
    if (!esFechaIso(this.fechaCorte())) {
      this.errorGeneracion.set('Elige la fecha de corte.');
      return;
    }
    this.ocupado.set(true);
    this.errorGeneracion.set(null);
    this.api.crear<ReporteGeneracion>('/administracion/entregas/generacion', { hasta: this.fechaCorte() }).subscribe({
      next: (r) => {
        this.ocupado.set(false);
        this.generando.set(false);
        this.reporte.set(r);
        this.entregas.reload();
        this.armado.reload();
      },
      error: (error: unknown) => {
        this.ocupado.set(false);
        this.errorGeneracion.set(aErrorApi(error).message);
      },
    });
  }

  protected cerrarGeneracion() {
    if (!this.ocupado()) this.generando.set(false);
  }
}
