import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateRegistroDto {
  @IsString()
  @IsNotEmpty()
  idLote: string;

  @IsString()
  @IsNotEmpty()
  nombreProductor: string;

  @IsString()
  @IsNotEmpty()
  ubicacionFinca: string;

  @IsString()
  @IsNotEmpty()
  coordenadasGPS: string;

  @IsNumber()
  altitud: number;

  @IsString()
  @IsNotEmpty()
  variedadCafe: string;

  @IsNumber()
  fechaCosecha: number;

  @IsString()
  resultadosCata: string;

  @IsNumber()
  nivelHumedad: number;
}
