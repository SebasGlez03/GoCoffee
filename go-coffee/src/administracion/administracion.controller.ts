import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdministracionService } from './administracion.service';
import { FiltrosSuscripcionesDto } from './dto/filtros-suscripciones.dto';
import { FechaDto, FiltrosEntregasDto, GenerarEntregasDto } from './dto/fecha.dto';
import { CambiarEstadoEntregaDto, CambiarEstadoEntregasDto } from './dto/cambiar-estado-entrega.dto';

/** lo usan el ADMINISTRADOR y el OPERADOR de logística */
@ApiTags('Administración')
@ApiBearerAuth()
@Controller('administracion')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMINISTRADOR', 'OPERADOR')
export class AdministracionController {
  constructor(private readonly servicio: AdministracionService) {}

  @Get('tablero')
  tablero() {
    return this.servicio.tablero();
  }

  @Get('suscripciones')
  suscripciones(@Query() filtros: FiltrosSuscripcionesDto) {
    return this.servicio.listarSuscripciones(filtros);
  }

  @Get('suscripciones/:id')
  suscripcion(@Param('id', ParseIntPipe) id: number) {
    return this.servicio.detalleSuscripcion(id);
  }

  /** Entregas de un dia */
  @Get('entregas')
  entregas(@Query() filtros: FiltrosEntregasDto) {
    return this.servicio.listarEntregas(filtros.fecha, filtros.estado);
  }

  /** Reporte de armado de un dia*/
  @Get('entregas/armado')
  armado(@Query() { fecha }: FechaDto) {
    return this.servicio.reporteArmado(fecha);
  }

  @Post('entregas/generacion')
  @HttpCode(200)
  generar(@Body() { hasta }: GenerarEntregasDto) {
    return this.servicio.generarEntregas(hasta);
  }

  @Patch('entregas/estado')
  cambiarEstados(@Body() { ids, estado }: CambiarEstadoEntregasDto) {
    return this.servicio.cambiarEstadoEntregas(ids, estado);
  }

  /** Cambio de estado de una entrega. */
  @Patch('entregas/:id/estado')
  cambiarEstado(@Param('id', ParseIntPipe) id: number, @Body() { estado }: CambiarEstadoEntregaDto) {
    return this.servicio.cambiarEstadoEntrega(id, estado);
  }
}
