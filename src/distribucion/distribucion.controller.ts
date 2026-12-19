// src/distribucion/distribucion.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateDistribucionDto } from './dto/create-distribucion.dto';

@Controller('distribucion')
export class DistribucionController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post('iniciar')
  async iniciarDistribucion(@Body() dto: CreateDistribucionDto) {
    return this.blockchainService.iniciarDistribucion(
      dto.idLote,
      dto.cantidadTotal,
      dto.cantidadProductos,
      dto.previousStageHash,
    );
  }

  @Post('crear-producto')
  async crearProducto(
    @Body()
    createProductoDto: {
      idLote: string;
      pesoProducto: number;
      previousStageHash: string;
      indice: number;
    },
  ) {
    return await this.blockchainService.crearProducto(
      createProductoDto.idLote,
      createProductoDto.pesoProducto,
      createProductoDto.previousStageHash,
      createProductoDto.indice,
    );
  }

  @Get('producto/:idProducto')
  async obtenerDatosProducto(@Param('idProducto') idProducto: string) {
    try {
      const datos = await this.blockchainService
        .getDistribucionContract()
        .obtenerDatosProducto(idProducto);

      // Crear un objeto estructurado a partir de los datos retornados
      const datosFormateados = {
        idProducto: datos.idProducto,
        idLoteOriginal: datos.idLoteOriginal,
        pesoProducto: datos.pesoProducto.toString(),
        previousStageHash: datos.previousStageHash,
        fechaDistribucion: datos.fechaDistribucion.toString(),
        distribucionHash: datos.distribucionHash,
      };

      return {
        success: true,
        datos: datosFormateados,
      };
    } catch (error) {
      console.error('Error al obtener datos del producto:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get(['productos/:idLote', 'lote/:idLote'])
  async obtenerProductosDelLote(@Param('idLote') idLote: string) {
    return this.blockchainService.obtenerProductosDelLote(idLote);
  }

  @Get('hash/:idProducto')
  async obtenerHashDistribucion(@Param('idProducto') idProducto: string) {
    try {
      const hash = await this.blockchainService
        .getDistribucionContract()
        .obtenerHashDistribucion(idProducto);
      return {
        success: true,
        hash,
      };
    } catch (error) {
      console.error('Error al obtener hash de distribución:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
