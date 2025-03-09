import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateRegistroDto } from './dto/create-registro.dto';

@Controller('api/registro-finca')
export class RegistroFincaController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post()
  async registrarLote(@Body() createRegistroDto: CreateRegistroDto) {
    return await this.blockchainService.registrarLote(
      createRegistroDto.idLote,
      createRegistroDto.nombreProductor,
      createRegistroDto.ubicacionFinca,
      createRegistroDto.coordenadasGPS,
      createRegistroDto.altitud,
      createRegistroDto.variedadCafe,
      createRegistroDto.fechaCosecha,
      createRegistroDto.resultadosCata,
      createRegistroDto.nivelHumedad,
    );
  }

  @Get(':idLote')
  async obtenerDatosLote(@Param('idLote') idLote: string) {
    return await this.blockchainService.obtenerDatosLote(idLote);
  }
}
