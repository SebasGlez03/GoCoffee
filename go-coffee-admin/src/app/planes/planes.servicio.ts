import { Injectable, inject } from '@angular/core';
import { Api, recursoApi } from '../nucleo/api';
import type { CrearPlanCuerpo, ModificacionPlan, ModificarPlanCuerpo, Plan, PlanAdministracion } from '../nucleo/tipos';

@Injectable({ providedIn: 'root' })
export class PlanesServicio {
  private readonly api = inject(Api);

  crear(cuerpo: CrearPlanCuerpo) {
    return this.api.crear<Plan>('/planes', cuerpo);
  }

  modificar(cuerpo: ModificarPlanCuerpo) {
    return this.api.reemplazar<ModificacionPlan>('/planes', cuerpo);
  }

  retirar(id: number) {
    return this.api.eliminar<Plan>(`/planes/${id}`);
  }

  reactivar(id: number) {
    return this.modificar({ id, estadoPlan: 'ACTUAL' });
  }
}

export const listaPlanes = () => recursoApi<PlanAdministracion[]>(() => '/administracion/planes');

export const unPlan = (id: () => number | undefined) =>
  recursoApi<PlanAdministracion>(() => {
    const valor = id();
    return valor === undefined ? undefined : `/administracion/planes/${valor}`;
  });

/** Convierte el parámetro de la dirección en un id válido, o undefined. */
export function idDeRuta(texto: string | undefined): number | undefined {
  if (!texto || !/^\d+$/.test(texto)) return undefined;
  const id = Number(texto);
  return id > 0 && id <= 2_147_483_647 ? id : undefined;
}

export function mensajeModificacion(resultado: ModificacionPlan): string {
  if (!resultado.nuevaVersion) return `Se guardaron los cambios de "${resultado.plan.nombre}".`;
  const n = resultado.suscripcionesConservadas;
  return (
    `Se creó una versión nueva de "${resultado.plan.nombre}" (#${resultado.plan.idPlan}) con las nuevas condiciones. ` +
    `${n === 1 ? 'La suscripción vigente conserva' : `Las ${n} suscripciones vigentes conservan`} las condiciones anteriores.`
  );
}
