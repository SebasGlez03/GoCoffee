import { Plan } from '../../dominio/entidades';
import { EstadoPlan } from '../../dominio/tipos';
import { ConteoSuscripciones, PlanesRepository } from '../dominio/planes.repository';

export class PlanMemoriaRepository implements PlanesRepository {
  private planes: Plan[] = [];
  private siguienteId = 1;

  findById(id: number): Promise<Plan | null> {
    const plan = this.planes.find((p) => p.idPlan === id);
    return Promise.resolve(plan ? { ...plan } : null);
  }

  findAll(): Promise<Plan[]> {
    return Promise.resolve(this.planes.map((plan) => ({ ...plan })));
  }

  save(entidad: Plan): Promise<Plan> {
    const nuevo = { ...entidad, idPlan: this.siguienteId++ };
    this.planes.push(nuevo);
    return Promise.resolve({ ...nuevo });
  }

  update(entidad: Plan): Promise<Plan> {
    const index = this.planes.findIndex((p) => p.idPlan === entidad.idPlan);
    if (index !== -1) this.planes[index] = { ...entidad };
    return Promise.resolve({ ...entidad });
  }

  delete(id: number): Promise<void> {
    this.planes = this.planes.filter((p) => p.idPlan !== id);
    return Promise.resolve();
  }

  findByEstado(estado: EstadoPlan): Promise<Plan[]> {
    return Promise.resolve(this.planes.filter((p) => p.estado === estado).map((p) => ({ ...p })));
  }

  // En memoria no hay suscripciones asociadas a los planes.
  contarSuscripciones(): Promise<ConteoSuscripciones> {
    return Promise.resolve({ vigentes: 0, totales: 0 });
  }

  conteosPorPlan(): Promise<Map<number, ConteoSuscripciones>> {
    return Promise.resolve(new Map<number, ConteoSuscripciones>());
  }

  async reemplazarPorNuevaVersion(idAnterior: number, nueva: Plan): Promise<Plan> {
    const creada = await this.save(nueva);
    const anterior = this.planes.find((p) => p.idPlan === idAnterior);
    if (anterior) {
      anterior.estado = 'OBSOLETO';
      anterior.remplazadoPorId = creada.idPlan;
    }
    return creada;
  }
}
