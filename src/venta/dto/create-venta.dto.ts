import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateVentaDto {
  @IsString()
  @IsNotEmpty()
  idProducto: string;

  @IsString()
  @IsNotEmpty()
  ubicacionVenta: string;

  @IsString()
  @IsNotEmpty()
  metodoPago: string;

  @IsNumber()
  precioVenta: number;

  @IsString()
  @IsNotEmpty()
  previousStageHash: string;
}
