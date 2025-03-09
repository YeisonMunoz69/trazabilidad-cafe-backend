import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateConsolidacionDto {
  @IsString()
  @IsNotEmpty()
  idLote: string;

  @IsNumber()
  cantidadTotal: number;

  @IsString()
  @IsNotEmpty()
  documentosDigitales: string;

  @IsString()
  @IsNotEmpty()
  calidad: string;

  @IsNumber()
  precioFijado: number;

  @IsString()
  @IsNotEmpty()
  previousStageHash: string;
}
