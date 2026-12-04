import { Component, ElementRef, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Aviso } from '../../compartido/aviso';
import { Avisos } from '../../compartido/avisos';
import { Cargando } from '../../compartido/cargando';
import { ConCambiosSinGuardar } from '../../compartido/cambios-sin-guardar.guard';
import { MensajeError } from '../../compartido/mensaje-error';
import { NoEncontrado } from '../../compartido/no-encontrado';
import { aErrorApi } from '../../nucleo/errores';
import { DETALLE_FRECUENCIA, NOMBRE_FRECUENCIA } from '../../nucleo/formato';
import { FRECUENCIAS_ENTREGA } from '../../nucleo/tipos';
import type { FrecuenciaEntrega, ModificarPlanCuerpo, PlanAdministracion } from '../../nucleo/tipos';
import { PlanesServicio, idDeRuta, mensajeModificacion, unPlan } from '../planes.servicio';

type Campo = 'nombre' | 'cantidadBolsas' | 'precio' | 'frecuenciaEntrega';

const MENSAJES: Record<Campo, Record<string, string>> = {
  nombre: { required: 'Escribe el nombre del plan.', maxlength: 'Usa como máximo 60 caracteres.' },
  cantidadBolsas: {
    required: 'Escribe cuántas bolsas incluye.',
    min: 'El plan debe incluir al menos 1 bolsa.',
    max: 'Un plan puede incluir como máximo 20 bolsas.',
    pattern: 'Escribe un número entero de bolsas.',
  },
  precio: {
    required: 'Escribe el precio por entrega.',
    min: 'El precio debe ser mayor a 0.',
    max: 'El precio no puede pasar de $100,000.',
  },
  frecuenciaEntrega: { required: 'Elige la frecuencia de entrega.' },
};

@Component({
  selector: 'app-plan-formulario',
  imports: [ReactiveFormsModule, RouterLink, Aviso, Cargando, MensajeError, NoEncontrado],
  templateUrl: './plan-formulario.html',
  host: { '(window:beforeunload)': 'avisarAlCerrar($event)' },
})
export class PlanFormulario implements ConCambiosSinGuardar {
  private readonly servicio = inject(PlanesServicio);
  private readonly router = inject(Router);
  private readonly avisos = inject(Avisos);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Solo existe al editar (/planes/:id/editar). */
  readonly id = input<string>();

  protected readonly esEdicion = computed(() => this.id() !== undefined);
  protected readonly idPlan = computed(() => idDeRuta(this.id()));
  protected readonly plan = unPlan(this.idPlan);
  protected readonly datos = computed(() => (this.plan.hasValue() ? this.plan.value() : undefined));
  protected readonly noExiste = computed(
    () =>
      this.esEdicion() &&
      (this.idPlan() === undefined || aErrorApi(this.plan.error()).tipo === 'no-encontrado'),
  );

  protected readonly formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    cantidadBolsas: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(20),
      Validators.pattern(/^\d+$/),
    ]),
    precio: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(100000)]),
    frecuenciaEntrega: new FormControl<FrecuenciaEntrega | ''>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly frecuencias = FRECUENCIAS_ENTREGA;
  protected readonly nombreFrecuencia = NOMBRE_FRECUENCIA;
  protected readonly detalleFrecuencia = DETALLE_FRECUENCIA;

  protected readonly enviado = signal(false);
  protected readonly guardando = signal(false);
  protected readonly errorServidor = signal<string | null>(null);
  private guardado = false;

  private readonly valores = toSignal(this.formulario.valueChanges, { initialValue: this.formulario.getRawValue() });

  /** Al editar un plan con suscripciones vigentes, cambiar condiciones crea una versión nueva. */
  protected readonly creaVersionNueva = computed(() => {
    const plan = this.datos();
    this.valores();
    return !!plan && plan.suscripcionesVigentes > 0 && this.cambiaCondiciones(plan);
  });

  constructor() {
    effect(() => {
      const plan = this.datos();
      if (plan && !this.formulario.dirty) {
        this.formulario.reset({
          nombre: plan.nombre,
          cantidadBolsas: plan.cantidadBolsas,
          precio: plan.precio,
          frecuenciaEntrega: plan.frecuenciaEntrega,
        });
      }
    });
  }

  hayCambiosSinGuardar() {
    return this.formulario.dirty && !this.guardado;
  }

  protected avisarAlCerrar(evento: BeforeUnloadEvent) {
    if (this.hayCambiosSinGuardar()) evento.preventDefault();
  }

  protected mostrarError(campo: Campo) {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || this.enviado());
  }

  protected mensajeError(campo: Campo) {
    const errores = this.formulario.controls[campo].errors ?? {};
    const clave = Object.keys(MENSAJES[campo]).find((k) => k in errores);
    return clave ? MENSAJES[campo][clave] : '';
  }

  protected guardar() {
    this.enviado.set(true);
    this.errorServidor.set(null);
    if (this.formulario.invalid) {
      const primero = (Object.keys(this.formulario.controls) as Campo[]).find((c) => this.formulario.controls[c].invalid);
      this.elemento.nativeElement.querySelector<HTMLElement>(`#${primero}`)?.focus();
      return;
    }

    const v = this.formulario.getRawValue();
    const datos = {
      nombre: v.nombre.trim(),
      cantidadBolsas: Number(v.cantidadBolsas),
      precio: Number(v.precio),
      frecuenciaEntrega: v.frecuenciaEntrega as FrecuenciaEntrega,
    };
    const plan = this.datos();

    this.guardando.set(true);
    if (this.esEdicion() && plan) {
      const cuerpo: ModificarPlanCuerpo = { id: plan.idPlan };
      if (datos.nombre !== plan.nombre) cuerpo.nombre = datos.nombre;
      if (datos.cantidadBolsas !== plan.cantidadBolsas) cuerpo.cantidadBolsas = datos.cantidadBolsas;
      if (datos.precio !== plan.precio) cuerpo.precio = datos.precio;
      if (datos.frecuenciaEntrega !== plan.frecuenciaEntrega) cuerpo.frecuenciaEntrega = datos.frecuenciaEntrega;
      this.servicio.modificar(cuerpo).subscribe({
        next: (resultado) => this.terminar(resultado.plan.idPlan ?? plan.idPlan, mensajeModificacion(resultado)),
        error: (error: unknown) => this.fallar(error),
      });
    } else {
      this.servicio.crear(datos).subscribe({
        next: (creado) => this.terminar(creado.idPlan, `Se creó "${creado.nombre}". Ya aparece en el catálogo.`),
        error: (error: unknown) => this.fallar(error),
      });
    }
  }

  private cambiaCondiciones(plan: PlanAdministracion) {
    const v = this.formulario.getRawValue();
    return (
      Number(v.cantidadBolsas) !== plan.cantidadBolsas ||
      Number(v.precio) !== plan.precio ||
      v.frecuenciaEntrega !== plan.frecuenciaEntrega
    );
  }

  private terminar(idPlan: number | undefined, mensaje: string) {
    this.guardado = true;
    this.avisos.mostrar(mensaje);
    void this.router.navigate(idPlan ? ['/planes', idPlan] : ['/planes']);
  }

  private fallar(error: unknown) {
    this.guardando.set(false);
    this.errorServidor.set(aErrorApi(error).message);
  }
}
