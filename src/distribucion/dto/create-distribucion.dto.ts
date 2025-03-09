// src/distribucion/dto/create-distribucion.dto.ts
import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateDistribucionDto {
  @IsString()
  @IsNotEmpty()
  idLote: string;

  @IsNumber()
  cantidadTotal: number;

  @IsNumber()
  cantidadProductos: number;

  @IsString()
  @IsNotEmpty()
  previousStageHash: string;
}
