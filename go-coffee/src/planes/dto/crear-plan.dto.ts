import { IsIn, IsInt, IsNotEmpty, IsNumber, IsPositive, IsString, Max, MaxLength, Min } from 'class-validator';
import { FRECUENCIAS_ENTREGA } from '../../dominio/tipos';
import type { FrecuenciaEntrega } from '../../dominio/tipos';
import type { CrearPlanCuerpo } from '../../contrato/contrato';

export class CrearPlanDto implements CrearPlanCuerpo {
  @IsString()
  @IsNotEmpty({ message: 'Escribe el nombre del plan.' })
  @MaxLength(60, { message: 'El nombre debe tener como máximo 60 caracteres.' })
  nombre!: string;

  @IsInt({ message: 'La cantidad de bolsas debe ser un número entero.' })
  @Min(1, { message: 'El plan debe incluir al menos 1 bolsa.' })
  @Max(20, { message: 'Un plan puede incluir como máximo 20 bolsas.' })
  cantidadBolsas!: number;

  @IsNumber({}, { message: 'El precio debe ser un número.' })
  @IsPositive({ message: 'El precio debe ser mayor a 0.' })
  @Max(100000, { message: 'El precio no puede pasar de $100,000.' })
  precio!: number;

  @IsIn(FRECUENCIAS_ENTREGA, { message: 'Elige una frecuencia de entrega válida.' })
  frecuenciaEntrega!: FrecuenciaEntrega;
}
