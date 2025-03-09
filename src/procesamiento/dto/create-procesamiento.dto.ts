// src/procesamiento/dto/create-procesamiento.dto.ts
import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateProcesamientoDto {
  @IsString()
  @IsNotEmpty()
  idLote: string;

  @IsString()
  @IsNotEmpty()
  tipoBeneficio: string;

  @IsNumber()
  duracionFermentacion: number;

  @IsString()
  @IsNotEmpty()
  condicionesSecado: string;

  @IsNumber()
  temperaturaTostado: number;

  @IsNumber()
  duracionTostado: number;

  @IsString()
  certificaciones: string;

  @IsString()
  @IsNotEmpty()
  previousStageHash: string;
}
