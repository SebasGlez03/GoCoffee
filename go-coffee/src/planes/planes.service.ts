import { Inject, Injectable } from '@nestjs/common';
import { PLAN_REPOSITORY } from './infra/planes.tokens';
import type { PlanesRepository } from './dominio/planes.repository';
import { Plan } from '../dominio/entidades';
import {
  CantidadBolsasInvalidaError,
  EstadoPlanInvalidoError,
  FrecuenciaPlanInvalidoError,
  IdInvalidoError,
  NombrePlanVacioError,
  PlanDatosRequeridosError,
  PlanNoEncontradoError,
  PlanReemplazadoError,
  PlanRetiradoError,
  PrecioInvalidoError,
} from '../dominio/errores';
import { CrearPlanDto } from './dto/crear-plan.dto';
import { PlanMapper } from './mapper/plan.mapper';
import { ModificarPlanDto } from './dto/modificar-plan.dto';
import { EstadoPlan } from '../dominio/tipos';
import type {
  ModificacionPlanRespuesta,
  PlanAdministracionRespuesta,
} from '../contrato/contrato';

@Injectable()
export class PlanesService {
  constructor(
    @Inject(PLAN_REPOSITORY) private readonly repo: PlanesRepository,
  ) {}

  async buscarPlanPorId(id: number): Promise<Plan> {
    if (id === undefined || id === null || Number.isNaN(id) || id <= 0) {
      throw new IdInvalidoError();
    }

    const plan = await this.repo.findById(id);
    if (!plan) {
      throw new PlanNoEncontradoError(id);
    }

    return plan;
  }

  async buscarTodosLosPlanes(): Promise<Plan[]> {
    return this.repo.findAll();
  }

  async listarParaAdministracion(): Promise<PlanAdministracionRespuesta[]> {
    const [planes, conteos] = await Promise.all([
      this.repo.findAll(),
      this.repo.conteosPorPlan(),
    ]);
    return planes
      .sort((a, b) => (b.idPlan ?? 0) - (a.idPlan ?? 0))
      .map((plan) => {
        const idPlan = plan.idPlan ?? 0;
        const conteo = conteos.get(idPlan) ?? { vigentes: 0, totales: 0 };
        return {
          ...plan,
          idPlan,
          suscripcionesVigentes: conteo.vigentes,
          suscripcionesTotales: conteo.totales,
        };
      });
  }

  async obtenerParaAdministracion(id: number): Promise<PlanAdministracionRespuesta> {
    const plan = await this.buscarPlanPorId(id);
    const conteo = await this.repo.contarSuscripciones(id);
    return {
      ...plan,
      idPlan: id,
      suscripcionesVigentes: conteo.vigentes,
      suscripcionesTotales: conteo.totales,
    };
  }

  async guardarNuevoPlan(dto: CrearPlanDto): Promise<Plan> {
    if (!dto) {
      throw new PlanDatosRequeridosError();
    }
    if (!dto.nombre || dto.nombre.trim() === '') {
      throw new NombrePlanVacioError();
    }
    if (
      dto.cantidadBolsas === undefined ||
      dto.cantidadBolsas === null ||
      dto.cantidadBolsas <= 0
    ) {
      throw new CantidadBolsasInvalidaError();
    }
    if (dto.precio === undefined || dto.precio === null || dto.precio < 0) {
      throw new PrecioInvalidoError();
    }
    if (!dto.frecuenciaEntrega) {
      throw new FrecuenciaPlanInvalidoError();
    }

    const nuevoPlan = PlanMapper.toDomain({ ...dto, nombre: dto.nombre.trim() });
    return await this.repo.save(nuevoPlan);
  }

  /**
   * Las condiciones de quien ya está suscrito no cambian: si se modifican precio,
   * bolsas o frecuencia de un plan con suscripciones vigentes, se crea una versión
   * nueva para las futuras suscripciones y la anterior queda OBSOLETO.
   * Cambiar solo el nombre o el estado se aplica sobre el mismo plan.
   */
  async modificarNuevoPlan(dto: ModificarPlanDto): Promise<ModificacionPlanRespuesta> {
    if (!dto) {
      throw new PlanDatosRequeridosError();
    }

    if (
      dto.id === undefined ||
      dto.id === null ||
      Number.isNaN(dto.id) ||
      dto.id <= 0
    ) {
      throw new IdInvalidoError();
    }

    const planExistente = await this.repo.findById(dto.id);
    if (!planExistente) {
      throw new PlanNoEncontradoError(dto.id);
    }
    if (planExistente.estado === 'OBSOLETO') {
      throw new PlanReemplazadoError(planExistente.nombre, planExistente.remplazadoPorId);
    }

    if (dto.nombre !== undefined) {
      if (!dto.nombre || dto.nombre.trim() === '') {
        throw new NombrePlanVacioError();
      }
    }

    if (dto.cantidadBolsas !== undefined) {
      if (dto.cantidadBolsas <= 0) {
        throw new CantidadBolsasInvalidaError();
      }
    }

    if (dto.precio !== undefined) {
      if (dto.precio < 0) {
        throw new PrecioInvalidoError();
      }
    }

    const planModificado = PlanMapper.toUpdateDomain(
      { ...dto, nombre: dto.nombre?.trim() },
      planExistente,
    );
    const cambiaCondiciones =
      planModificado.precio !== planExistente.precio ||
      planModificado.cantidadBolsas !== planExistente.cantidadBolsas ||
      planModificado.frecuenciaEntrega !== planExistente.frecuenciaEntrega;
    const { vigentes } = await this.repo.contarSuscripciones(dto.id);

    if (cambiaCondiciones && vigentes > 0) {
      const nuevaVersion = await this.repo.reemplazarPorNuevaVersion(dto.id, {
        ...planModificado,
        idPlan: undefined,
        remplazadoPorId: undefined,
        fechaCreacion: new Date(),
      });
      return {
        plan: nuevaVersion,
        nuevaVersion: true,
        idPlanAnterior: dto.id,
        suscripcionesConservadas: vigentes,
      };
    }

    return {
      plan: await this.repo.update(planModificado),
      nuevaVersion: false,
      idPlanAnterior: null,
      suscripcionesConservadas: 0,
    };
  }

  /**
   * Retirar un plan lo saca del catálogo (INACTIVO): deja de aceptar nuevas
   * suscripciones, pero quienes ya lo tienen lo conservan. No se borra.
   */
  async retirarPlan(id: number): Promise<Plan> {
    const plan = await this.buscarPlanPorId(id);
    if (plan.estado === 'INACTIVO') {
      throw new PlanRetiradoError(plan.nombre);
    }
    if (plan.estado === 'OBSOLETO') {
      throw new PlanReemplazadoError(plan.nombre, plan.remplazadoPorId);
    }
    return this.repo.update({ ...plan, estado: 'INACTIVO' });
  }

  async buscarPlanesPorEstado(estado: EstadoPlan): Promise<Plan[]> {
    const estadosValidos: EstadoPlan[] = ['OBSOLETO', 'ACTUAL', 'INACTIVO'];

    if (!estado || !estadosValidos.includes(estado)) {
      throw new EstadoPlanInvalidoError(estado, estadosValidos);
    }

    return await this.repo.findByEstado(estado);
  }
}
