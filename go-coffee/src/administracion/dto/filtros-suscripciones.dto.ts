import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ESTADOS_SUSCRIPCION } from '../../dominio/tipos';
import type { EstadoSuscripcion } from '../../dominio/tipos';
import type { FiltrosSuscripcionesConsulta } from '../../contrato/contrato';

export class FiltrosSuscripcionesDto implements FiltrosSuscripcionesConsulta {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  q?: string;

  @IsOptional()
  @IsIn(ESTADOS_SUSCRIPCION, { message: 'Elige un estado de suscripción válido.' })
  estado?: EstadoSuscripcion;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El plan debe ser un número.' })
  @Min(1)
  planId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número.' })
  @Min(1, { message: 'La página debe ser 1 o mayor.' })
  pagina?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100, { message: 'Se pueden mostrar como máximo 100 por página.' })
  porPagina?: number;
}
