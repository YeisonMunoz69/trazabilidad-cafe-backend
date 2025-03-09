// src/procesamiento/procesamiento.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateProcesamientoDto } from './dto/create-procesamiento.dto';

@Controller('procesamiento')
export class ProcesamientoController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post()
  async registrarProcesamiento(
    @Body() createProcesamientoDto: CreateProcesamientoDto,
  ) {
    return await this.blockchainService.registrarProcesamiento(
      createProcesamientoDto.idLote,
      createProcesamientoDto.tipoBeneficio,
      createProcesamientoDto.duracionFermentacion,
      createProcesamientoDto.condicionesSecado,
      createProcesamientoDto.temperaturaTostado,
      createProcesamientoDto.duracionTostado,
      createProcesamientoDto.certificaciones,
      createProcesamientoDto.previousStageHash,
    );
  }

  @Get(':idLote')
  async obtenerDatosProcesamiento(@Param('idLote') idLote: string) {
    try {
      const datos = await this.blockchainService
        .getProcesamientoContract()
        .obtenerDatosProcesamiento(idLote);

      // Crear un objeto estructurado a partir de los datos retornados
      const datosFormateados = {
        idLote: datos.idLote,
        tipoBeneficio: datos.tipoBeneficio,
        duracionFermentacion: datos.duracionFermentacion.toString(),
        condicionesSecado: datos.condicionesSecado,
        temperaturaTostado: datos.temperaturaTostado.toString(),
        duracionTostado: datos.duracionTostado.toString(),
        certificaciones: datos.certificaciones,
        previousStageHash: datos.previousStageHash,
        fechaProcesamiento: datos.fechaProcesamiento.toString(),
        procesamientoHash: datos.procesamientoHash,
      };

      return {
        success: true,
        datos: datosFormateados,
      };
    } catch (error) {
      console.error('Error al obtener datos de procesamiento:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('hash/:idLote')
  async obtenerHashProcesamiento(@Param('idLote') idLote: string) {
    try {
      const hash = await this.blockchainService
        .getProcesamientoContract()
        .obtenerHashProcesamiento(idLote);
      return {
        success: true,
        hash,
      };
    } catch (error) {
      console.error('Error al obtener hash de procesamiento:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
