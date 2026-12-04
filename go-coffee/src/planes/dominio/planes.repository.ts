import { Plan } from '../../dominio/entidades';
import { Repository } from '../../dominio/entidades-repo';
import { EstadoPlan } from '../../dominio/tipos';

export interface ConteoSuscripciones {
  vigentes: number;
  totales: number;
}

export interface PlanesRepository extends Repository<Plan> {
  findByEstado(estado: EstadoPlan): Promise<Plan[]>;
  /** Suscripciones del plan: vigentes (ACTIVA, PAUSADA, SUSPENDIDA) y totales. */
  contarSuscripciones(idPlan: number): Promise<ConteoSuscripciones>;
  conteosPorPlan(): Promise<Map<number, ConteoSuscripciones>>;
  /** Crea la versión nueva y deja la anterior OBSOLETO apuntando a ella, en una sola transacción. */
  reemplazarPorNuevaVersion(idAnterior: number, nueva: Plan): Promise<Plan>;
}
