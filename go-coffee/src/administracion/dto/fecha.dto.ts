import { IsIn, IsOptional, Matches } from 'class-validator';
import { ESTADOS_ENTREGA } from '../../dominio/tipos';
import type { EstadoEntrega } from '../../dominio/tipos';
import type { FiltrosEntregasConsulta, GenerarEntregasCuerpo } from '../../contrato/contrato';

const FECHA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const MENSAJE_FECHA = 'Escribe la fecha con el formato AAAA-MM-DD.';

export class FechaDto {
  @Matches(FECHA, { message: MENSAJE_FECHA })
  fecha!: string;
}

export class FiltrosEntregasDto extends FechaDto implements FiltrosEntregasConsulta {
  @IsOptional()
  @IsIn(ESTADOS_ENTREGA, { message: 'Elige un estado de entrega válido.' })
  estado?: EstadoEntrega;
}

export class GenerarEntregasDto implements GenerarEntregasCuerpo {
  @Matches(FECHA, { message: MENSAJE_FECHA })
  hasta!: string;
}
