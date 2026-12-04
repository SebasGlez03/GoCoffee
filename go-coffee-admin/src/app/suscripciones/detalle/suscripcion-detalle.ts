import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cargando } from '../../compartido/cargando';
import { MensajeError } from '../../compartido/mensaje-error';
import { NoEncontrado } from '../../compartido/no-encontrado';
import { recursoApi } from '../../nucleo/api';
import { aErrorApi } from '../../nucleo/errores';
import {
  NOMBRE_DIA,
  NOMBRE_ESTADO_COBRO,
  NOMBRE_ESTADO_ENTREGA,
  NOMBRE_ESTADO_SOLICITUD,
  NOMBRE_ESTADO_SUSCRIPCION,
  NOMBRE_FRECUENCIA,
  NOMBRE_MOLIENDA,
  TONO_COBRO,
  TONO_ENTREGA,
  TONO_SOLICITUD,
  TONO_SUSCRIPCION,
  bolsas,
  fecha,
  fechaCorta,
  moneda,
} from '../../nucleo/formato';
import type { SuscripcionDetalle as Datos } from '../../nucleo/tipos';
import { puede } from '../../sesion/permisos';
import { Sesion } from '../../sesion/sesion';

const MOTIVOS: Record<string, string> = {
  COBRO_FALLIDO: 'por un cobro fallido',
};

@Component({
  selector: 'app-suscripcion-detalle',
  imports: [RouterLink, Cargando, MensajeError, NoEncontrado],
  templateUrl: './suscripcion-detalle.html',
})
export class SuscripcionDetalle {
  private readonly rol = inject(Sesion).rol;

  readonly id = input<string>();

  protected readonly idSuscripcion = computed(() => {
    const texto = this.id() ?? '';
    const numero = Number(texto);
    return /^\d+$/.test(texto) && numero > 0 && numero <= 2_147_483_647 ? numero : undefined;
  });
  protected readonly suscripcion = recursoApi<Datos>(() =>
    this.idSuscripcion() === undefined ? undefined : `/administracion/suscripciones/${this.idSuscripcion()}`,
  );
  protected readonly noExiste = computed(
    () => this.idSuscripcion() === undefined || aErrorApi(this.suscripcion.error()).tipo === 'no-encontrado',
  );
  protected readonly verCobros = computed(() => puede(this.rol(), 'cobros'));
  protected readonly verCambios = computed(() => puede(this.rol(), 'cambiosPlan'));

  protected readonly nombreEstado = NOMBRE_ESTADO_SUSCRIPCION;
  protected readonly tonoEstado = TONO_SUSCRIPCION;
  protected readonly nombreEntrega = NOMBRE_ESTADO_ENTREGA;
  protected readonly tonoEntrega = TONO_ENTREGA;
  protected readonly nombreCobro = NOMBRE_ESTADO_COBRO;
  protected readonly tonoCobro = TONO_COBRO;
  protected readonly nombreSolicitud = NOMBRE_ESTADO_SOLICITUD;
  protected readonly tonoSolicitud = TONO_SOLICITUD;
  protected readonly nombreDia = NOMBRE_DIA;
  protected readonly nombreMolienda = NOMBRE_MOLIENDA;
  protected readonly nombreFrecuencia = NOMBRE_FRECUENCIA;
  protected readonly motivos = MOTIVOS;
  protected readonly moneda = moneda;
  protected readonly fecha = fecha;
  protected readonly fechaCorta = fechaCorta;
  protected readonly bolsas = bolsas;
}
