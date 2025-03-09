import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateDespachoDto {
  @IsString()
  @IsNotEmpty()
  idLote: string;

  @IsString()
  @IsNotEmpty()
  numeroDocumento: string;

  @IsNumber()
  fechaDespacho: number;

  @IsString()
  @IsNotEmpty()
  paisDestino: string;

  @IsString()
  @IsNotEmpty()
  rutaLogistica: string;

  @IsString()
  @IsNotEmpty()
  transportista: string;

  @IsNumber()
  tiempoEstimadoArribo: number;

  @IsString()
  @IsNotEmpty()
  previousStageHash: string;
}
