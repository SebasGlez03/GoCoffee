import { Injectable } from '@nestjs/common';
import { ConteoSuscripciones, PlanesRepository } from '../dominio/planes.repository';
import { Plan } from '../../dominio/entidades';
import { PrismaService } from '../../common/prisma/prisma.service';
import type { Plan as PlanPrisma } from '@prisma/client';
import type {
  EstadoPlan,
  FrecuenciaEntrega,
} from '../../dominio/tipos';

const ESTADOS_VIGENTES = ['ACTIVA', 'PAUSADA', 'SUSPENDIDA'];

@Injectable()
export class PlanPrismaRepository implements PlanesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: number): Promise<Plan | null> {
    const item = await this.prisma.client.plan.findUnique({
      where: { planId: id },
    });

    if (!item) return null;

    return this.toDomain(item);
  }

  async findAll(): Promise<Plan[]> {
    const items = await this.prisma.client.plan.findMany();
    return items.map((item) => this.toDomain(item));
  }

  async save(entidad: Plan): Promise<Plan> {
    const created = await this.prisma.client.plan.create({
      data: {
        nombre: entidad.nombre,
        cantidadBolsas: entidad.cantidadBolsas,
        precio: entidad.precio,
        frecuenciaEntrega: entidad.frecuenciaEntrega,
        fechaCreacion: entidad.fechaCreacion,
        estado: entidad.estado,
        remplazadoPorId: entidad.remplazadoPorId ?? null,
      },
    });

    return this.toDomain(created);
  }

  async update(entidad: Plan): Promise<Plan> {
    const updated = await this.prisma.client.plan.update({
      where: { planId: entidad.idPlan! },
      data: {
        nombre: entidad.nombre,
        cantidadBolsas: entidad.cantidadBolsas,
        precio: entidad.precio,
        frecuenciaEntrega: entidad.frecuenciaEntrega,
        fechaCreacion: entidad.fechaCreacion,
        estado: entidad.estado,
        remplazadoPorId: entidad.remplazadoPorId ?? null,
      },
    });

    return this.toDomain(updated);
  }

  async delete(id: number): Promise<void> {
    await this.prisma.client.plan.delete({
      where: { planId: id },
    });
  }

  async findByEstado(estado: EstadoPlan): Promise<Plan[]> {
    const items = await this.prisma.client.plan.findMany({
      where: { estado },
    });

    return items.map((item) => this.toDomain(item));
  }

  async contarSuscripciones(idPlan: number): Promise<ConteoSuscripciones> {
    const [vigentes, totales] = await Promise.all([
      this.prisma.client.suscripcion.count({
        where: { planId: idPlan, estadoSuscripcion: { in: ESTADOS_VIGENTES } },
      }),
      this.prisma.client.suscripcion.count({ where: { planId: idPlan } }),
    ]);
    return { vigentes, totales };
  }

  async conteosPorPlan(): Promise<Map<number, ConteoSuscripciones>> {
    const grupos = await this.prisma.client.suscripcion.groupBy({
      by: ['planId', 'estadoSuscripcion'],
      _count: { _all: true },
    });
    const conteos = new Map<number, ConteoSuscripciones>();
    for (const grupo of grupos) {
      const actual = conteos.get(grupo.planId) ?? { vigentes: 0, totales: 0 };
      actual.totales += grupo._count._all;
      if (ESTADOS_VIGENTES.includes(grupo.estadoSuscripcion)) actual.vigentes += grupo._count._all;
      conteos.set(grupo.planId, actual);
    }
    return conteos;
  }

  async reemplazarPorNuevaVersion(idAnterior: number, nueva: Plan): Promise<Plan> {
    const creada = await this.prisma.client.$transaction(async (tx) => {
      const plan = await tx.plan.create({
        data: {
          nombre: nueva.nombre,
          cantidadBolsas: nueva.cantidadBolsas,
          precio: nueva.precio,
          frecuenciaEntrega: nueva.frecuenciaEntrega,
          fechaCreacion: nueva.fechaCreacion,
          estado: nueva.estado,
        },
      });
      await tx.plan.update({
        where: { planId: idAnterior },
        data: { estado: 'OBSOLETO', remplazadoPorId: plan.planId },
      });
      return plan;
    });
    return this.toDomain(creada);
  }

  private toDomain(item: PlanPrisma): Plan {
    return {
      idPlan: item.planId,
      nombre: item.nombre,
      cantidadBolsas: item.cantidadBolsas,
      precio: item.precio,
      remplazadoPorId: item.remplazadoPorId ?? undefined,
      fechaCreacion: item.fechaCreacion,
      estado: item.estado as EstadoPlan,
      frecuenciaEntrega: item.frecuenciaEntrega as FrecuenciaEntrega,
    };
  }
}