import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsIn, IsInt, Min } from 'class-validator';
import { ESTADOS_LOGISTICOS } from '../../contrato/contrato';
import type {
  CambiarEstadoEntregaCuerpo,
  CambiarEstadoEntregasCuerpo,
  EstadoLogistico,
} from '../../contrato/contrato';

const MENSAJE_ESTADO = 'El estado debe ser ARMADA, ENVIADA o ENTREGADA.';

export class CambiarEstadoEntregaDto implements CambiarEstadoEntregaCuerpo {
  @IsIn(ESTADOS_LOGISTICOS, { message: MENSAJE_ESTADO })
  estado!: EstadoLogistico;
}

export class CambiarEstadoEntregasDto implements CambiarEstadoEntregasCuerpo {
  @IsArray({ message: 'Envía la lista de entregas.' })
  @ArrayNotEmpty({ message: 'Selecciona al menos una entrega.' })
  @ArrayMaxSize(500, { message: 'Se pueden actualizar como máximo 500 entregas a la vez.' })
  @IsInt({ each: true, message: 'Cada entrega debe ser un número.' })
  @Min(1, { each: true })
  ids!: number[];

  @IsIn(ESTADOS_LOGISTICOS, { message: MENSAJE_ESTADO })
  estado!: EstadoLogistico;
}
