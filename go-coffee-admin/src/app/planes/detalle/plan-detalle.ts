import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Aviso } from '../../compartido/aviso';
import { Avisos, AvisoPanel } from '../../compartido/avisos';
import { Cargando } from '../../compartido/cargando';
import { Confirmar } from '../../compartido/confirmar';
import { MensajeError } from '../../compartido/mensaje-error';
import { NoEncontrado } from '../../compartido/no-encontrado';
import { aErrorApi } from '../../nucleo/errores';
import { DETALLE_FRECUENCIA, NOMBRE_ESTADO_PLAN, NOMBRE_FRECUENCIA, TONO_PLAN, bolsas, fecha, moneda } from '../../nucleo/formato';
import { PlanesServicio, idDeRuta, unPlan } from '../planes.servicio';

@Component({
  selector: 'app-plan-detalle',
  imports: [RouterLink, Aviso, Cargando, Confirmar, MensajeError, NoEncontrado],
  templateUrl: './plan-detalle.html',
})
export class PlanDetalle {
  private readonly servicio = inject(PlanesServicio);

  readonly id = input<string>();

  protected readonly idPlan = computed(() => idDeRuta(this.id()));
  protected readonly plan = unPlan(this.idPlan);
  protected readonly datos = computed(() => (this.plan.hasValue() ? this.plan.value() : undefined));
  protected readonly noExiste = computed(
    () => this.idPlan() === undefined || aErrorApi(this.plan.error()).tipo === 'no-encontrado',
  );

  protected readonly aviso = signal<AvisoPanel | null>(inject(Avisos).tomar());
  protected readonly confirmandoRetiro = signal(false);
  protected readonly ocupado = signal(false);

  protected readonly nombreEstado = NOMBRE_ESTADO_PLAN;
  protected readonly tono = TONO_PLAN;
  protected readonly detalleFrecuencia = DETALLE_FRECUENCIA;
  protected readonly nombreFrecuencia = NOMBRE_FRECUENCIA;
  protected readonly moneda = moneda;
  protected readonly bolsas = bolsas;
  protected readonly fecha = fecha;

  protected retirar() {
    const plan = this.datos();
    if (!plan) return;
    this.ocupado.set(true);
    this.servicio.retirar(plan.idPlan).subscribe({
      next: () => this.terminar({ tono: 'exito', texto: `Se retiró "${plan.nombre}". Ya no aparece en el catálogo.` }),
      error: (error: unknown) => this.terminar({ tono: 'error', texto: aErrorApi(error).message }),
    });
  }

  protected reactivar() {
    const plan = this.datos();
    if (!plan) return;
    this.ocupado.set(true);
    this.servicio.reactivar(plan.idPlan).subscribe({
      next: () => this.terminar({ tono: 'exito', texto: `"${plan.nombre}" vuelve a estar disponible en el catálogo.` }),
      error: (error: unknown) => this.terminar({ tono: 'error', texto: aErrorApi(error).message }),
    });
  }

  private terminar(aviso: AvisoPanel) {
    this.aviso.set(aviso);
    this.ocupado.set(false);
    this.confirmandoRetiro.set(false);
    this.plan.reload();
  }
}
