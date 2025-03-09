// src/distribucion/distribucion.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateDistribucionDto } from './dto/create-distribucion.dto';

@Controller('distribucion')
export class DistribucionController {
  constructor(private readonly blockchainService: BlockchainService) {}

  // src/distribucion/distribucion.controller.ts
  @Post('iniciar')
  async iniciarDistribucion(
    @Body() createDistribucionDto: CreateDistribucionDto,
  ) {
    try {
      // Verificamos que el hash previo coincide con el almacenado en Despacho
      const despachoContract = this.blockchainService.getDespachoContract();
      const hashReal = await despachoContract.obtenerHashDespacho(
        createDistribucionDto.idLote,
      );

      if (hashReal !== createDistribucionDto.previousStageHash) {
        return {
          success: false,
          error:
            'Hash inválido: La información del despacho puede haber sido alterada',
        };
      }

      // Accedemos directamente al contrato y usamos el método que sabemos que existe
      const distribucionContract =
        this.blockchainService.getDistribucionContract();

      // Usar el método existente con un número reducido de productos
      const tx = await distribucionContract.distribuirLote(
        createDistribucionDto.idLote,
        createDistribucionDto.cantidadTotal,
        1, // Reduce a 1 solo producto para minimizar gas
        createDistribucionDto.previousStageHash,
        { gasLimit: 6000000 },
      );

      await tx.wait();

      // Obtenemos los productos generados
      const productos = await distribucionContract.obtenerProductosDelLote(
        createDistribucionDto.idLote,
      );

      return {
        success: true,
        txHash: tx.hash,
        productos,
        mensaje: 'Distribución iniciada con éxito',
      };
    } catch (error) {
      console.error('Error al iniciar distribución:', error);
      return {
        success: false,
        error: error.message,
      };
    }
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

  // Mantener los endpoints existentes...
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

  @Get('productos/:idLote')
  async obtenerProductosDelLote2(@Param('idLote') idLote: string) {
    try {
      const productos =
        await this.blockchainService.obtenerProductosDelLote(idLote);
      return {
        success: true,
        productos,
      };
    } catch (error) {
      console.error('Error al obtener productos del lote:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('lote/:idLote')
  async obtenerProductosDelLote(@Param('idLote') idLote: string) {
    try {
      const productos =
        await this.blockchainService.obtenerProductosDelLote(idLote);
      return productos;
    } catch (error) {
      console.error('Error al obtener productos del lote:', error);
      return {
        success: false,
        error: error.message,
      };
    }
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
