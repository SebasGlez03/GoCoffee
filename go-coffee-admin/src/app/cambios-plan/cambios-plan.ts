import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Aviso } from '../compartido/aviso';
import { AvisoPanel } from '../compartido/avisos';
import { Cargando } from '../compartido/cargando';
import { Confirmar } from '../compartido/confirmar';
import { EstadoVacio } from '../compartido/estado-vacio';
import { MensajeError } from '../compartido/mensaje-error';
import { Api, recursoApi } from '../nucleo/api';
import { aErrorApi } from '../nucleo/errores';
import { NOMBRE_ESTADO_SOLICITUD, NOMBRE_FRECUENCIA, TONO_SOLICITUD, fechaCorta, moneda } from '../nucleo/formato';
import { ESTADOS_SOLICITUD } from '../nucleo/tipos';
import type { OpcionesCambioPlan, SolicitudCambioPlan } from '../nucleo/tipos';

interface Resolucion {
  solicitud: SolicitudCambioPlan;
  aceptar: boolean;
}

@Component({
  selector: 'app-cambios-plan',
  imports: [ReactiveFormsModule, RouterLink, Aviso, Cargando, Confirmar, EstadoVacio, MensajeError],
  templateUrl: './cambios-plan.html',
})
export class CambiosPlan {
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  /** ?estado=&q= ; sin estado se muestran las pendientes. */
  readonly estado = input<string>();
  readonly q = input<string>();

  protected readonly estadoElegido = computed(() =>
    this.estado() === 'TODAS' ? '' : (ESTADOS_SOLICITUD.find((e) => e === this.estado()) ?? 'PENDIENTE'),
  );
  protected readonly solicitudes = recursoApi<SolicitudCambioPlan[]>(() => '/cambios-plan');
  protected readonly buscador = new FormControl('', { nonNullable: true });

  protected readonly visibles = computed(() => {
    if (!this.solicitudes.hasValue()) return [];
    const texto = (this.q() ?? '').trim().toLowerCase().replace(/^#/, '');
    const estado = this.estadoElegido();
    return this.solicitudes
      .value()
      .filter(
        (s) =>
          (!estado || s.estadoSolicitud === estado) &&
          (!texto ||
            (s.suscripcion.usuario?.email ?? '').toLowerCase().includes(texto) ||
            String(s.idSuscripcion) === texto),
      )
      .sort((a, b) => a.fechaSolicitud.localeCompare(b.fechaSolicitud));
  });
  protected readonly pendientes = computed(() =>
    this.solicitudes.hasValue() ? this.solicitudes.value().filter((s) => s.estadoSolicitud === 'PENDIENTE').length : 0,
  );

  protected readonly aviso = signal<AvisoPanel | null>(null);
  protected readonly resolucion = signal<Resolucion | null>(null);
  protected readonly ocupado = signal(false);
  /** Ciclos a los que el administrador puede mover el cambio al aprobarlo. */
  protected readonly ciclos = signal<OpcionesCambioPlan['ciclosAplicacion'] | null>(null);
  protected readonly cicloElegido = signal<number | null>(null);
  protected readonly errorCiclos = signal<string | null>(null);
  protected readonly hayFiltros = computed(() => !!this.q()?.trim() || this.estado() !== undefined);

  protected readonly estados = ESTADOS_SOLICITUD;
  protected readonly nombreEstado = NOMBRE_ESTADO_SOLICITUD;
  protected readonly tono = TONO_SOLICITUD;
  protected readonly nombreFrecuencia = NOMBRE_FRECUENCIA;
  protected readonly fechaCorta = fechaCorta;
  protected readonly moneda = moneda;

  constructor() {
    effect(() => {
      const texto = this.q() ?? '';
      if (texto !== this.buscador.value) this.buscador.setValue(texto, { emitEvent: false });
    });
    this.buscador.valueChanges
      .pipe(
        map((t) => t.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((texto) => this.filtrar({ q: texto || null }));
  }

  protected limpiarFiltros() {
    this.buscador.setValue('', { emitEvent: false });
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected abrir(solicitud: SolicitudCambioPlan, aceptar: boolean) {
    this.ciclos.set(null);
    this.errorCiclos.set(null);
    this.cicloElegido.set(solicitud.numCicloAplicacion);
    this.resolucion.set({ solicitud, aceptar });
    if (!aceptar) return;
    this.api
      .obtener<OpcionesCambioPlan>(`/suscripciones/${solicitud.idSuscripcion}/cambios-plan/opciones`)
      .subscribe({
        next: (opciones) => {
          this.ciclos.set(opciones.ciclosAplicacion);
          if (!opciones.ciclosAplicacion.some((c) => c.numCiclo === solicitud.numCicloAplicacion)) {
            this.cicloElegido.set(opciones.ciclosAplicacion[0]?.numCiclo ?? null);
          }
        },
        error: (error: unknown) => this.errorCiclos.set(aErrorApi(error).message),
      });
  }

  protected filtrar(cambios: Record<string, string | null>) {
    void this.router.navigate([], { queryParams: cambios, queryParamsHandling: 'merge', replaceUrl: true });
  }

  protected confirmar() {
    const r = this.resolucion();
    if (!r) return;
    this.ocupado.set(true);
    const ciclo = this.cicloElegido();
    const cuerpo =
      r.aceptar && ciclo !== null && ciclo !== r.solicitud.numCicloAplicacion
        ? { aceptar: true, numCicloAplicacion: ciclo }
        : { aceptar: r.aceptar };
    this.api
      .modificar<SolicitudCambioPlan>(`/cambios-plan/${r.solicitud.idSolicitud}/resolucion`, cuerpo)
      .subscribe({
        next: (s) => {
          const cliente = s.suscripcion.usuario?.email ?? `la suscripción #${s.idSuscripcion}`;
          this.aviso.set(
            r.aceptar
              ? { tono: 'exito', texto: `Se aprobó el cambio de ${cliente}. Se aplicará en el ciclo ${s.numCicloAplicacion} (${fechaCorta(s.fechaNuevoCiclo)}).` }
              : { tono: 'info', texto: `Se rechazó el cambio de ${cliente}. Conserva su plan actual.` },
          );
          this.terminar();
        },
        error: (error: unknown) => {
          this.aviso.set({ tono: 'error', texto: aErrorApi(error).message });
          this.terminar();
        },
      });
  }

  protected cancelar() {
    if (!this.ocupado()) this.resolucion.set(null);
  }

  private terminar() {
    this.ocupado.set(false);
    this.resolucion.set(null);
    this.solicitudes.reload();
  }
}
