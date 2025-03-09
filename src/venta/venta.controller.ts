// src/venta/venta.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CreateVentaDto } from './dto/create-venta.dto';

@Controller('venta')
export class VentaController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post()
  async registrarVenta(@Body() createVentaDto: CreateVentaDto) {
    return await this.blockchainService.registrarVenta(
      createVentaDto.idProducto,
      createVentaDto.ubicacionVenta,
      createVentaDto.metodoPago,
      createVentaDto.precioVenta,
      createVentaDto.previousStageHash,
    );
  }

  @Get(':idProducto')
  async obtenerDatosVenta(@Param('idProducto') idProducto: string) {
    try {
      const datos = await this.blockchainService
        .getVentaContract()
        .obtenerDatosVenta(idProducto);

      // Convertir BigInts a strings
      const datosFormateados = {
        idProducto: datos.idProducto,
        comprador: datos.comprador,
        precioVenta: datos.precioVenta.toString(),
        ubicacionVenta: datos.ubicacionVenta,
        metodoPago: datos.metodoPago,
        previousStageHash: datos.previousStageHash,
        fechaVenta: datos.fechaVenta.toString(),
        ventaHash: datos.ventaHash,
      };

      return {
        success: true,
        datos: datosFormateados,
      };
    } catch (error) {
      console.error('Error al obtener datos de venta:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('verificar/:idProducto')
  async verificarProductoVendido(@Param('idProducto') idProducto: string) {
    return await this.blockchainService.verificarProductoVendido(idProducto);
  }

  @Get('hash/:idProducto')
  async obtenerHashVenta(@Param('idProducto') idProducto: string) {
    try {
      const hash = await this.blockchainService
        .getVentaContract()
        .obtenerHashVenta(idProducto);
      return {
        success: true,
        hash,
      };
    } catch (error) {
      console.error('Error al obtener hash de venta:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
