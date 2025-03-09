// src/despacho/despacho.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateDespachoDto } from './dto/create-despacho.dto';

@Controller('despacho')
export class DespachoController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post()
  async registrarDespacho(@Body() createDespachoDto: CreateDespachoDto) {
    return await this.blockchainService.registrarDespacho(
      createDespachoDto.idLote,
      createDespachoDto.numeroDocumento,
      createDespachoDto.fechaDespacho,
      createDespachoDto.paisDestino,
      createDespachoDto.rutaLogistica,
      createDespachoDto.transportista,
      createDespachoDto.tiempoEstimadoArribo,
      createDespachoDto.previousStageHash,
    );
  }

  @Get(':idLote')
  async obtenerDatosDespacho(@Param('idLote') idLote: string) {
    try {
      const datos = await this.blockchainService
        .getDespachoContract()
        .obtenerDatosDespacho(idLote);

      // Crear un objeto estructurado a partir de los datos retornados
      const datosFormateados = {
        idLote: datos.idLote,
        numeroDocumento: datos.numeroDocumento,
        fechaDespacho: datos.fechaDespacho.toString(),
        paisDestino: datos.paisDestino,
        rutaLogistica: datos.rutaLogistica,
        transportista: datos.transportista,
        tiempoEstimadoArribo: datos.tiempoEstimadoArribo.toString(),
        previousStageHash: datos.previousStageHash,
        fechaRegistroDespacho: datos.fechaRegistroDespacho.toString(),
        despachoHash: datos.despachoHash,
      };

      return {
        success: true,
        datos: datosFormateados,
      };
    } catch (error) {
      console.error('Error al obtener datos de despacho:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('hash/:idLote')
  async obtenerHashDespacho(@Param('idLote') idLote: string) {
    try {
      const hash = await this.blockchainService
        .getDespachoContract()
        .obtenerHashDespacho(idLote);
      return {
        success: true,
        hash,
      };
    } catch (error) {
      console.error('Error al obtener hash de despacho:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
