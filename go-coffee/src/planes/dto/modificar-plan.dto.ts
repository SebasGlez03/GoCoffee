import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { FRECUENCIAS_ENTREGA } from '../../dominio/tipos';
import type { FrecuenciaEntrega } from '../../dominio/tipos';
import type { EstadoPlanEditable, ModificarPlanCuerpo } from '../../contrato/contrato';

export class ModificarPlanDto implements ModificarPlanCuerpo {
  @IsInt()
  @Min(1)
  id!: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Escribe el nombre del plan.' })
  @MaxLength(60, { message: 'El nombre debe tener como máximo 60 caracteres.' })
  nombre?: string;

  @IsOptional()
  @IsInt({ message: 'La cantidad de bolsas debe ser un número entero.' })
  @Min(1, { message: 'El plan debe incluir al menos 1 bolsa.' })
  @Max(20, { message: 'Un plan puede incluir como máximo 20 bolsas.' })
  cantidadBolsas?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El precio debe ser un número.' })
  @IsPositive({ message: 'El precio debe ser mayor a 0.' })
  @Max(100000, { message: 'El precio no puede pasar de $100,000.' })
  precio?: number;

  @IsOptional()
  @IsIn(FRECUENCIAS_ENTREGA, { message: 'Elige una frecuencia de entrega válida.' })
  frecuenciaEntrega?: FrecuenciaEntrega;

  @IsOptional()
  @IsIn(['ACTUAL', 'INACTIVO'], { message: 'El estado debe ser ACTUAL o INACTIVO.' })
  estadoPlan?: EstadoPlanEditable;
}
