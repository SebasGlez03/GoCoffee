import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { CiclosService } from '../suscripciones/ciclos.service';
import {
  EntregaNoEncontradaError,
  EntregaSinPagoError,
  FechaFueraDeRangoError,
  SuscripcionNoEncontradaError,
  TransicionEntregaInvalidaError,
} from '../dominio/errores';
import type {
  DiaSemana,
  EstadoCobro,
  EstadoEntrega,
  EstadoPlan,
  EstadoSolicitud,
  EstadoSuscripcion,
  FrecuenciaEntrega,
  TipoMolienda,
} from '../dominio/tipos';
import type {
  CambioEstadoEntregasRespuesta,
  EntregaAdministracion,
  EstadoLogistico,
  FiltrosSuscripcionesConsulta,
  PaginaRespuesta,
  ReporteArmadoRespuesta,
  ReporteGeneracionRespuesta,
  SuscripcionAdministracionDetalle,
  SuscripcionAdministracionResumen,
  TableroRespuesta,
} from '../contrato/contrato';

const DIA_MS = 86_400_000;

const ESTADO_PREVIO: Record<EstadoLogistico, EstadoEntrega> = {
  ARMADA: 'PROGRAMADA',
  ENVIADA: 'ARMADA',
  ENTREGADA: 'ENVIADA',
};
const SIGUIENTE: Partial<Record<EstadoEntrega, EstadoLogistico>> = {
  PROGRAMADA: 'ARMADA',
  ARMADA: 'ENVIADA',
  ENVIADA: 'ENTREGADA',
};

const ENTREGAS_POR_MES: Record<FrecuenciaEntrega, number> = {
  SEMANAL: 52 / 12,
  QUINCENAL: 2,
  MENSUAL: 1,
};

const inicioDia = (fecha: string) => new Date(`${fecha}T00:00:00.000Z`);
const finDia = (fecha: string) => new Date(`${fecha}T23:59:59.999Z`);
const hoyUtc = () => new Date().toISOString().slice(0, 10);
const sumarDias = (fecha: string, dias: number) =>
  new Date(inicioDia(fecha).getTime() + dias * DIA_MS).toISOString().slice(0, 10);
const redondear = (n: number) => Math.round(n * 100) / 100;

const pagado = (cobros: { estadoCobro: string }[]) => cobros.some((c) => c.estadoCobro === 'PAGADO');
const fallidoPendiente = (cobros: { estadoCobro: string }[]) =>
  cobros.some((c) => c.estadoCobro === 'FALLIDO') && !pagado(cobros);

const incluirResumen = {
  usuario: { select: { idUsuario: true, email: true } },
  plan: true,
  ciclos: {
    include: { entrega: true, cobros: { select: { estadoCobro: true } } },
    orderBy: { numCiclo: 'asc' },
  },
} satisfies Prisma.SuscripcionInclude;

type SuscripcionConResumen = Prisma.SuscripcionGetPayload<{ include: typeof incluirResumen }>;

@Injectable()
export class AdministracionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ciclos: CiclosService,
  ) {}

  /* ------------------------------ Suscripciones ------------------------------ */

  async listarSuscripciones(
    filtros: FiltrosSuscripcionesConsulta,
  ): Promise<PaginaRespuesta<SuscripcionAdministracionResumen>> {
    const pagina = filtros.pagina ?? 1;
    const porPagina = filtros.porPagina ?? 20;
    const texto = filtros.q?.trim() ?? '';
    const where: Prisma.SuscripcionWhereInput = {
      ...(filtros.estado ? { estadoSuscripcion: filtros.estado } : {}),
      ...(filtros.planId ? { planId: { in: await this.versionesDelPlan(filtros.planId) } } : {}),
      ...(/^#\d+$/.test(texto)
        ? { idSuscripcion: Number(texto.slice(1)) }
        : /^\d+$/.test(texto)
          ? { OR: [{ idSuscripcion: Number(texto) }, { usuario: { email: { contains: texto } } }] }
          : texto
            ? { usuario: { email: { contains: texto, mode: 'insensitive' } } }
            : {}),
    };
    const [total, lista] = await Promise.all([
      this.prisma.client.suscripcion.count({ where }),
      this.prisma.client.suscripcion.findMany({
        where,
        include: incluirResumen,
        orderBy: { idSuscripcion: 'desc' },
        skip: (pagina - 1) * porPagina,
        take: porPagina,
      }),
    ]);
    return {
      elementos: lista.map((s) => this.resumen(s)),
      total,
      pagina,
      porPagina,
      totalPaginas: Math.max(1, Math.ceil(total / porPagina)),
    };
  }

  async detalleSuscripcion(id: number): Promise<SuscripcionAdministracionDetalle> {
    const s = await this.prisma.client.suscripcion.findUnique({
      where: { idSuscripcion: id },
      include: {
        ...incluirResumen,
        direccionEntrega: true,
        ciclos: {
          include: { entrega: true, cobros: { orderBy: { fechaCobro: 'desc' } } },
          orderBy: { numCiclo: 'desc' },
        },
        solicitudesCambio: {
          include: { planAnterior: true, planNuevo: true },
          orderBy: { idSolicitud: 'desc' },
        },
      },
    });
    if (!s) throw new SuscripcionNoEncontradaError(id);
    const planes = await this.nombresDePlanes(s.ciclos.map((c) => c.planIdAplicado));
    return {
      ...this.resumen(s),
      direccionEntrega: s.direccionEntrega,
      ciclos: s.ciclos.map((c) => ({
        idCiclo: c.idCiclo,
        numCiclo: c.numCiclo,
        fechaProgramada: c.fechaProgramada,
        plan: c.planIdAplicado ? { idPlan: c.planIdAplicado, nombre: planes.get(c.planIdAplicado) ?? '' } : null,
        precioAplicado: c.precioAplicado,
        entrega: c.entrega
          ? { idEntrega: c.entrega.idEntrega, estadoEntrega: c.entrega.estadoEntrega as EstadoEntrega }
          : null,
        cobros: c.cobros.map((cobro) => ({
          idCobro: cobro.idCobro,
          fechaCobro: cobro.fechaCobro,
          estadoCobro: cobro.estadoCobro as EstadoCobro,
          monto: cobro.monto,
          referencia: cobro.referencia,
        })),
      })),
      cambiosPlan: s.solicitudesCambio.map((sol) => ({
        idSolicitud: sol.idSolicitud,
        planAnterior: sol.nombreAnterior ?? sol.planAnterior.nombre,
        planNuevo: sol.nombreNuevo ?? sol.planNuevo.nombre,
        precioAnterior: sol.precioAnterior,
        precioNuevo: sol.precioNuevo,
        numCicloAplicacion: sol.numCicloAplicacion,
        fechaNuevoCiclo: sol.fechaNuevoCiclo,
        fechaSolicitud: sol.fechaSolicitud,
        fechaResolucion: sol.fechaResolucion,
        fechaAplicacion: sol.fechaAplicacion,
        estadoSolicitud: sol.estadoSolicitud as EstadoSolicitud,
      })),
    };
  }

  private resumen(s: SuscripcionConResumen): SuscripcionAdministracionResumen {
    const hoy = inicioDia(hoyUtc());
    const proximo = s.ciclos.find(
      (c) =>
        c.fechaProgramada >= hoy &&
        ['PROGRAMADA', 'ARMADA', 'ENVIADA'].includes(c.entrega?.estadoEntrega ?? ''),
    );
    return {
      id: s.idSuscripcion,
      cliente: s.usuario,
      plan: {
        idPlan: s.plan.planId,
        nombre: s.plan.nombre,
        precio: s.plan.precio,
        cantidadBolsas: s.plan.cantidadBolsas,
        frecuenciaEntrega: s.plan.frecuenciaEntrega as FrecuenciaEntrega,
        estado: s.plan.estado as EstadoPlan,
      },
      estadoSuscripcion: s.estadoSuscripcion as EstadoSuscripcion,
      motivoSuspension: s.motivoSuspension,
      diaSemanaEntrega: s.diaSemana as DiaSemana,
      tipoMolienda: s.tipoMolienda as TipoMolienda,
      fechaInicio: s.fechaInicio,
      proximaEntrega:
        proximo?.entrega
          ? {
              numCiclo: proximo.numCiclo,
              fecha: proximo.fechaProgramada,
              estadoEntrega: proximo.entrega.estadoEntrega as EstadoEntrega,
              pagada: pagado(proximo.cobros),
            }
          : null,
      cobrosFallidosPendientes: s.ciclos.filter((c) => fallidoPendiente(c.cobros)).length,
    };
  }

  private async versionesDelPlan(planId: number): Promise<number[]> {
    const planes = await this.prisma.client.plan.findMany({ select: { planId: true, remplazadoPorId: true } });
    const siguiente = new Map(planes.map((p) => [p.planId, p.remplazadoPorId]));
    const vigente = (id: number) => {
      let actual = id;
      for (let i = 0; i < planes.length && siguiente.get(actual); i += 1) actual = siguiente.get(actual)!;
      return actual;
    };
    const destino = vigente(planId);
    return planes.filter((p) => vigente(p.planId) === destino).map((p) => p.planId);
  }

  private async nombresDePlanes(ids: (number | null)[]) {
    const unicos = [...new Set(ids.filter((id): id is number => id !== null))];
    const planes = await this.prisma.client.plan.findMany({
      where: { planId: { in: unicos } },
      select: { planId: true, nombre: true, cantidadBolsas: true },
    });
    return new Map(planes.map((p) => [p.planId, p.nombre]));
  }

  /* -------------------------------- Entregas --------------------------------- */

  private ciclosDelDia(fecha: string, estado?: EstadoEntrega) {
    return this.prisma.client.ciclo.findMany({
      where: {
        fechaProgramada: { gte: inicioDia(fecha), lte: finDia(fecha) },
        entrega: estado ? { is: { estadoEntrega: estado } } : { isNot: null },
        suscripcionId: { not: null },
      },
      include: {
        entrega: true,
        cobros: { select: { estadoCobro: true } },
        suscripcion: {
          include: {
            usuario: { select: { email: true } },
            plan: true,
            direccionEntrega: true,
          },
        },
      },
      orderBy: [{ suscripcionId: 'asc' }],
    });
  }

  private async planesAplicados(ciclos: { planIdAplicado: number | null; suscripcion: { planId: number } | null }[]) {
    const ids = [...new Set(ciclos.map((c) => c.planIdAplicado ?? c.suscripcion?.planId ?? 0))];
    const planes = await this.prisma.client.plan.findMany({
      where: { planId: { in: ids } },
      select: { planId: true, nombre: true, cantidadBolsas: true },
    });
    return new Map(planes.map((p) => [p.planId, { idPlan: p.planId, nombre: p.nombre, cantidadBolsas: p.cantidadBolsas }]));
  }

  async listarEntregas(fecha: string, estado?: EstadoEntrega): Promise<EntregaAdministracion[]> {
    const ciclos = await this.ciclosDelDia(fecha, estado);
    const planes = await this.planesAplicados(ciclos);
    return ciclos
      .filter((c) => c.entrega && c.suscripcion)
      .map((c) => {
        const s = c.suscripcion!;
        return {
          idEntrega: c.entrega!.idEntrega,
          fecha: c.fechaProgramada,
          estadoEntrega: c.entrega!.estadoEntrega as EstadoEntrega,
          pagada: pagado(c.cobros),
          idSuscripcion: s.idSuscripcion,
          numCiclo: c.numCiclo,
          cliente: s.usuario?.email ?? null,
          plan: planes.get(c.planIdAplicado ?? s.planId) ?? null,
          tipoMolienda: s.tipoMolienda as TipoMolienda,
          estadoSuscripcion: s.estadoSuscripcion as EstadoSuscripcion,
          direccionEntrega: s.direccionEntrega,
        };
      });
  }

  async reporteArmado(fecha: string): Promise<ReporteArmadoRespuesta> {
    const entregas = await this.listarEntregas(fecha);
    const porArmar = entregas.filter((e) => e.estadoEntrega === 'PROGRAMADA' && e.pagada && e.plan);
    const agrupar = <K>(clave: (e: EntregaAdministracion) => K) => {
      const mapa = new Map<K, { entregas: number; bolsas: number; ejemplo: EntregaAdministracion }>();
      for (const e of porArmar) {
        const k = clave(e);
        const actual = mapa.get(k) ?? { entregas: 0, bolsas: 0, ejemplo: e };
        actual.entregas += 1;
        actual.bolsas += e.plan!.cantidadBolsas;
        mapa.set(k, actual);
      }
      return [...mapa.values()];
    };
    return {
      fecha,
      totalEntregas: porArmar.length,
      totalBolsas: porArmar.reduce((suma, e) => suma + e.plan!.cantidadBolsas, 0),
      porPlan: agrupar((e) => `${e.plan!.nombre}|${e.plan!.cantidadBolsas}`)
        .map(({ ejemplo, entregas, bolsas }) => ({ ...ejemplo.plan!, entregas, bolsas }))
        .sort((a, b) => b.bolsas - a.bolsas),
      porMolienda: agrupar((e) => e.tipoMolienda)
        .map(({ ejemplo, entregas, bolsas }) => ({ tipoMolienda: ejemplo.tipoMolienda, entregas, bolsas }))
        .sort((a, b) => b.bolsas - a.bolsas),
      detalle: agrupar((e) => `${e.plan!.nombre}|${e.plan!.cantidadBolsas}|${e.tipoMolienda}`)
        .map(({ ejemplo, entregas, bolsas }) => ({
          idPlan: ejemplo.plan!.idPlan,
          nombre: ejemplo.plan!.nombre,
          tipoMolienda: ejemplo.tipoMolienda,
          entregas,
          bolsas,
        }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre) || a.tipoMolienda.localeCompare(b.tipoMolienda)),
      excluidas: {
        sinPago: entregas.filter((e) => e.estadoEntrega === 'PROGRAMADA' && !e.pagada).length,
        yaArmadas: entregas.filter((e) => ['ARMADA', 'ENVIADA', 'ENTREGADA'].includes(e.estadoEntrega)).length,
        saltadas: entregas.filter((e) => e.estadoEntrega === 'SALTADA').length,
      },
    };
  }

  async cambiarEstadoEntrega(idEntrega: number, estado: EstadoLogistico): Promise<EntregaAdministracion> {
    const fecha = await this.prisma.client.$transaction(async (tx) => this.moverEntrega(tx, idEntrega, estado));
    const lista = await this.listarEntregas(fecha.toISOString().slice(0, 10));
    return lista.find((e) => e.idEntrega === idEntrega)!;
  }

  async cambiarEstadoEntregas(ids: number[], estado: EstadoLogistico): Promise<CambioEstadoEntregasRespuesta> {
    const respuesta: CambioEstadoEntregasRespuesta = { estado, actualizadas: [], rechazadas: [] };
    for (const idEntrega of [...new Set(ids)]) {
      try {
        await this.prisma.client.$transaction(async (tx) => {
          await this.moverEntrega(tx, idEntrega, estado);
        });
        respuesta.actualizadas.push(idEntrega);
      } catch (error) {
        respuesta.rechazadas.push({
          idEntrega,
          motivo: error instanceof Error ? error.message : 'No se pudo actualizar.',
        });
      }
    }
    return respuesta;
  }

  private async moverEntrega(tx: Prisma.TransactionClient, idEntrega: number, estado: EstadoLogistico) {
    const ciclo = await tx.ciclo.findFirst({
      where: { IdEntrega: idEntrega },
      include: { entrega: true, cobros: { select: { estadoCobro: true } } },
    });
    if (!ciclo?.entrega) throw new EntregaNoEncontradaError(idEntrega);
    if (ciclo.suscripcionId) {
      await tx.$queryRaw`SELECT id FROM suscripciones WHERE id = ${ciclo.suscripcionId} FOR UPDATE`;
    }
    const actual = await tx.entrega.findUniqueOrThrow({ where: { idEntrega } });
    if (actual.estadoEntrega !== ESTADO_PREVIO[estado]) {
      throw new TransicionEntregaInvalidaError(
        idEntrega,
        actual.estadoEntrega,
        estado,
        SIGUIENTE[actual.estadoEntrega as EstadoEntrega] ?? null,
      );
    }
    if (estado === 'ARMADA') {
      const cobros = await tx.cobro.findMany({ where: { cicloId: ciclo.idCiclo }, select: { estadoCobro: true } });
      if (!pagado(cobros)) throw new EntregaSinPagoError(idEntrega);
    }
    await tx.entrega.update({ where: { idEntrega }, data: { estadoEntrega: estado } });
    return ciclo.fechaProgramada;
  }

  async generarEntregas(hasta: string): Promise<ReporteGeneracionRespuesta> {
    const hoy = hoyUtc();
    const maxima = sumarDias(hoy, 62);
    if (hasta < hoy || hasta > maxima) throw new FechaFueraDeRangoError(hoy, maxima);

    const resultado = await this.ciclos.generarEntregas(finDia(hasta));
    const enPeriodo = (estado: EstadoEntrega) =>
      this.prisma.client.ciclo.count({
        where: {
          fechaProgramada: { gte: inicioDia(hoy), lte: finDia(hasta) },
          entrega: { is: { estadoEntrega: estado } },
        },
      });
    const [programadas, saltadas, repetidos] = await Promise.all([
      enPeriodo('PROGRAMADA'),
      enPeriodo('SALTADA'),
      this.prisma.client.$queryRaw<{ total: bigint }[]>`
        SELECT COUNT(*) AS total FROM (
          SELECT "suscripcionId" FROM ciclos
          WHERE "suscripcionId" IS NOT NULL
          GROUP BY "suscripcionId", "numCiclo" HAVING COUNT(*) > 1
        ) repetidos`,
    ]);
    return {
      hasta,
      ...resultado,
      periodo: { programadas, saltadas },
      duplicados: Number(repetidos[0]?.total ?? 0),
    };
  }

  /* --------------------------------- Tablero --------------------------------- */

  async tablero(): Promise<TableroRespuesta> {
    const ahora = new Date();
    const hoy = hoyUtc();
    const en7 = finDia(sumarDias(hoy, 6));
    const desde = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth(), 1));
    const hasta = new Date(Date.UTC(ahora.getUTCFullYear(), ahora.getUTCMonth() + 1, 1) - 1);

    const [porEstado, activas, cobrado, conFallido, solicitudes, proximos, armadas, enviadas, canceladas] = await Promise.all([
      this.prisma.client.suscripcion.groupBy({ by: ['estadoSuscripcion'], _count: { _all: true } }),
      this.prisma.client.suscripcion.findMany({
        where: { estadoSuscripcion: 'ACTIVA' },
        select: { plan: { select: { nombre: true, precio: true, frecuenciaEntrega: true } } },
      }),
      this.prisma.client.cobro.aggregate({
        where: { estadoCobro: 'PAGADO', fechaCobro: { gte: desde, lte: hasta } },
        _sum: { monto: true },
      }),
      this.prisma.client.ciclo.findMany({
        where: { cobros: { some: { estadoCobro: 'FALLIDO' } } },
        select: { cobros: { select: { estadoCobro: true } } },
      }),
      this.prisma.client.solicitudCambioPlanSuscrito.count({ where: { estadoSolicitud: 'PENDIENTE' } }),
      this.prisma.client.ciclo.findMany({
        where: {
          fechaProgramada: { lte: en7 },
          entrega: { is: { estadoEntrega: 'PROGRAMADA' } },
          suscripcion: { is: { estadoSuscripcion: { not: 'CANCELADA' } } },
        },
        select: { fechaProgramada: true, cobros: { select: { estadoCobro: true } } },
      }),
      this.prisma.client.entrega.count({ where: { estadoEntrega: 'ARMADA' } }),
      this.prisma.client.entrega.count({ where: { estadoEntrega: 'ENVIADA' } }),
      this.prisma.client.suscripcion.count({
        where: { estadoSuscripcion: 'CANCELADA', fechaCancelacion: { gte: desde, lte: hasta } },
      }),
    ]);

    const suscripciones = { ACTIVA: 0, PAUSADA: 0, SUSPENDIDA: 0, CANCELADA: 0, total: 0 };
    for (const fila of porEstado) {
      const estado = fila.estadoSuscripcion as EstadoSuscripcion;
      if (estado in suscripciones) suscripciones[estado] = fila._count._all;
      suscripciones.total += fila._count._all;
    }

    const porPlan = new Map<string, { suscripciones: number; ingresoMensual: number }>();
    let mrr = 0;
    for (const { plan } of activas) {
      const mensual = plan.precio * (ENTREGAS_POR_MES[plan.frecuenciaEntrega as FrecuenciaEntrega] ?? 1);
      mrr += mensual;
      const fila = porPlan.get(plan.nombre) ?? { suscripciones: 0, ingresoMensual: 0 };
      fila.suscripciones += 1;
      fila.ingresoMensual += mensual;
      porPlan.set(plan.nombre, fila);
    }

    const proximosDias = Array.from({ length: 7 }, (_, i) => {
      const fecha = sumarDias(hoy, i);
      const delDia = proximos.filter((c) => c.fechaProgramada.toISOString().slice(0, 10) === fecha);
      return { fecha, programadas: delDia.length, pagadas: delDia.filter((c) => pagado(c.cobros)).length };
    });
    const vigentes = proximos.filter((c) => c.fechaProgramada >= inicioDia(hoy));

    return {
      periodo: { desde, hasta },
      suscripciones,
      canceladasEnElPeriodo: canceladas,
      ingresoRecurrenteMensual: redondear(mrr),
      cobradoEnElMes: redondear(cobrado._sum.monto ?? 0),
      cobrosFallidosPendientes: conFallido.filter((c) => fallidoPendiente(c.cobros)).length,
      solicitudesCambioPendientes: solicitudes,
      despacho: {
        porArmar: proximos.filter((c) => pagado(c.cobros)).length,
        armadas,
        enviadas,
        sinPago: vigentes.filter((c) => !pagado(c.cobros)).length,
      },
      proximosDias,
      planesActivos: [...porPlan.entries()]
        .map(([nombre, fila]) => ({ nombre, suscripciones: fila.suscripciones, ingresoMensual: redondear(fila.ingresoMensual) }))
        .sort((a, b) => b.ingresoMensual - a.ingresoMensual),
    };
  }
}
