import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { PlanAdministracionRespuesta } from '../contrato/contrato';
import { PlanesService } from './planes.service';

/** Consultas del catálogo para el panel administrativo, con conteos de suscripciones. */
@ApiTags('Planes')
@ApiBearerAuth()
@Controller('administracion/planes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMINISTRADOR')
export class PlanesAdministracionController {
  constructor(private readonly servicio: PlanesService) {}

  /** Todos los planes (vigentes, obsoletos y retirados). 200 · 401 · 403. */
  @Get()
  listar(): Promise<PlanAdministracionRespuesta[]> {
    return this.servicio.listarParaAdministracion();
  }

  /** 200 · 400 · 401 · 403 · 404. */
  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number): Promise<PlanAdministracionRespuesta> {
    return this.servicio.obtenerParaAdministracion(id);
  }
}
