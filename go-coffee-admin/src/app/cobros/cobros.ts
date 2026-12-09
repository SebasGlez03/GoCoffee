import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Aviso } from '../compartido/aviso';
import { AvisoPanel } from '../compartido/avisos';
import { Cargando } from '../compartido/cargando';
import { Confirmar } from '../compartido/confirmar';
import { EstadoVacio } from '../compartido/estado-vacio';
import { MensajeError } from '../compartido/mensaje-error';
import { Paginador } from '../compartido/paginador';
import { Api, recursoApi } from '../nucleo/api';
import { aErrorApi } from '../nucleo/errores';
import {
  NOMBRE_ESTADO_COBRO,
  NOMBRE_ESTADO_ENTREGA,
  TONO_COBRO,
  TONO_ENTREGA,
  esFechaIso,
  fechaCorta,
  hoy,
  moneda,
  sumarDias,
} from '../nucleo/formato';
import type { CicloAdministracion, CobroRegistrado, EstadoCobro, RegistrarCobroCuerpo } from '../nucleo/tipos';

type Situacion = 'SIN_COBRO' | 'PAGADO' | 'FALLIDO' | 'SALTADA';

const POR_PAGINA = 20;

const SITUACIONES: { valor: Situacion; texto: string }[] = [
  { valor: 'SIN_COBRO', texto: 'Pendientes de cobro' },
  { valor: 'FALLIDO', texto: 'Con cobro fallido' },
  { valor: 'PAGADO', texto: 'Pagados' },
  { valor: 'SALTADA', texto: 'Entregas saltadas' },
];

function situacion(c: CicloAdministracion): Situacion {
  if (c.cobros.some((x) => x.estadoCobro === 'PAGADO')) return 'PAGADO';
  if (c.entrega?.estadoEntrega === 'SALTADA') return 'SALTADA';
  if (c.cobros.some((x) => x.estadoCobro === 'FALLIDO')) return 'FALLIDO';
  return 'SIN_COBRO';
}

@Component({
  selector: 'app-cobros',
  imports: [ReactiveFormsModule, RouterLink, Aviso, Cargando, Confirmar, EstadoVacio, MensajeError, Paginador],
  templateUrl: './cobros.html',
})
export class Cobros {
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  /** ?desde=&hasta=&situacion=&idSuscripcion=&q=&pagina= */
  readonly desde = input<string>();
  readonly hasta = input<string>();
  readonly situacion = input<string>();
  readonly idSuscripcion = input<string>();
  readonly q = input<string>();
  readonly pagina = input<string>();

  protected readonly buscador = new FormControl('', { nonNullable: true });

  protected readonly rangoDesde = computed(() => (esFechaIso(this.desde()) ? this.desde()! : sumarDias(hoy(), -30)));
  protected readonly rangoHasta = computed(() => (esFechaIso(this.hasta()) ? this.hasta()! : sumarDias(hoy(), 14)));
  protected readonly situacionElegida = computed(() => SITUACIONES.find((s) => s.valor === this.situacion())?.valor ?? '');
  protected readonly suscripcionElegida = computed(() => (/^\d+$/.test(this.idSuscripcion() ?? '') ? this.idSuscripcion()! : ''));
  protected readonly rangoInvalido = computed(() => this.rangoDesde() > this.rangoHasta());

  protected readonly ciclos = recursoApi<CicloAdministracion[]>(
    () => (this.rangoInvalido() ? undefined : '/administracion/ciclos'),
    () => ({ desde: this.rangoDesde(), hasta: this.rangoHasta(), idSuscripcion: this.suscripcionElegida() }),
  );

  /** Ciclos que pasan los filtros de situación y correo. */
  protected readonly filtrados = computed(() => {
    if (!this.ciclos.hasValue()) return [];
    const elegida = this.situacionElegida();
    const texto = (this.q() ?? '').trim().toLowerCase();
    return this.ciclos
      .value()
      .filter(
        (c) =>
          (!elegida || situacion(c) === elegida) &&
          (!texto || (c.suscripcion?.usuario?.email ?? '').toLowerCase().includes(texto)),
      );
  });
  protected readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.filtrados().length / POR_PAGINA)));
  protected readonly paginaActual = computed(() =>
    Math.min(this.totalPaginas(), Math.max(1, Number(this.pagina()) || 1)),
  );
  protected readonly visibles = computed(() =>
    this.filtrados().slice((this.paginaActual() - 1) * POR_PAGINA, this.paginaActual() * POR_PAGINA),
  );
  protected readonly porPagina = POR_PAGINA;
  protected readonly conteo = computed(() => {
    const cuenta: Record<Situacion, number> = { SIN_COBRO: 0, PAGADO: 0, FALLIDO: 0, SALTADA: 0 };
    if (this.ciclos.hasValue()) for (const c of this.ciclos.value()) cuenta[situacion(c)] += 1;
    return cuenta;
  });

  protected readonly aviso = signal<AvisoPanel | null>(null);
  protected readonly cicloACobrar = signal<CicloAdministracion | null>(null);
  protected readonly guardando = signal(false);
  protected readonly errorCobro = signal<string | null>(null);
  protected readonly enviado = signal(false);

  protected readonly formulario = new FormGroup({
    estadoCobro: new FormControl<EstadoCobro | null>(null, Validators.required),
    referencia: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(160)] }),
  });

  protected readonly situaciones = SITUACIONES;
  protected readonly situacionDe = situacion;
  protected readonly nombreCobro = NOMBRE_ESTADO_COBRO;
  protected readonly tonoCobro = TONO_COBRO;
  protected readonly nombreEntrega = NOMBRE_ESTADO_ENTREGA;
  protected readonly tonoEntrega = TONO_ENTREGA;
  protected readonly fechaCorta = fechaCorta;
  protected readonly moneda = moneda;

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

  protected elegirFecha(campo: 'desde' | 'hasta', valor: string) {
    if (esFechaIso(valor)) this.filtrar({ [campo]: valor });
  }

  protected limpiarFiltros() {
    this.buscador.setValue('', { emitEvent: false });
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected abrirCobro(ciclo: CicloAdministracion) {
    this.formulario.reset({ estadoCobro: null, referencia: '' });
    this.enviado.set(false);
    this.errorCobro.set(null);
    this.cicloACobrar.set(ciclo);
  }

  protected cerrarCobro() {
    if (!this.guardando()) this.cicloACobrar.set(null);
  }

  protected mostrarError(campo: 'estadoCobro' | 'referencia') {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || this.enviado());
  }

  protected registrar() {
    const ciclo = this.cicloACobrar();
    this.enviado.set(true);
    if (!ciclo?.suscripcion || this.formulario.invalid) return;
    const { estadoCobro, referencia } = this.formulario.getRawValue();
    const cuerpo: RegistrarCobroCuerpo = {
      idSuscripcion: ciclo.suscripcion.idSuscripcion,
      numCiclo: ciclo.numCiclo,
      estadoCobro: estadoCobro!,
      ...(referencia.trim() ? { referencia: referencia.trim() } : {}),
    };
    this.guardando.set(true);
    this.errorCobro.set(null);
    this.api.crear<CobroRegistrado>('/cobros', cuerpo).subscribe({
      next: (cobro) => {
        const quien = `la suscripción #${cuerpo.idSuscripcion}, ciclo ${cuerpo.numCiclo}`;
        this.aviso.set(
          cobro.estadoCobro === 'PAGADO'
            ? { tono: 'exito', texto: `Se registró el pago de ${quien}.` }
            : { tono: 'advertencia', texto: `Se registró el cobro fallido de ${quien}. La suscripción quedó suspendida.` },
        );
        this.guardando.set(false);
        this.cicloACobrar.set(null);
        this.ciclos.reload();
      },
      error: (error: unknown) => {
        this.guardando.set(false);
        this.errorCobro.set(aErrorApi(error).message);
      },
    });
  }
}
