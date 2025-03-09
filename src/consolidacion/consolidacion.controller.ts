// src/consolidacion/consolidacion.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateConsolidacionDto } from './dto/create-consolidacion.dto';

@Controller('consolidacion')
export class ConsolidacionController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post()
  async registrarConsolidacion(
    @Body() createConsolidacionDto: CreateConsolidacionDto,
  ) {
    return await this.blockchainService.registrarConsolidacion(
      createConsolidacionDto.idLote,
      createConsolidacionDto.cantidadTotal,
      createConsolidacionDto.documentosDigitales,
      createConsolidacionDto.calidad,
      createConsolidacionDto.precioFijado,
      createConsolidacionDto.previousStageHash,
    );
  }

  @Get(':idLote')
  async obtenerDatosConsolidacion(@Param('idLote') idLote: string) {
    try {
      const datos = await this.blockchainService
        .getConsolidacionContract()
        .obtenerDatosConsolidacion(idLote);

      // Crear un objeto estructurado a partir de los datos retornados
      const datosFormateados = {
        idLote: datos.idLote,
        cantidadTotal: datos.cantidadTotal.toString(),
        documentosDigitales: datos.documentosDigitales,
        calidad: datos.calidad,
        precioFijado: datos.precioFijado.toString(),
        previousStageHash: datos.previousStageHash,
        fechaConsolidacion: datos.fechaConsolidacion.toString(),
        consolidacionHash: datos.consolidacionHash,
      };

      return {
        success: true,
        datos: datosFormateados,
      };
    } catch (error) {
      console.error('Error al obtener datos de consolidación:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('hash/:idLote')
  async obtenerHashConsolidacion(@Param('idLote') idLote: string) {
    try {
      const hash = await this.blockchainService
        .getConsolidacionContract()
        .obtenerHashConsolidacion(idLote);
      return {
        success: true,
        hash,
      };
    } catch (error) {
      console.error('Error al obtener hash de consolidación:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
