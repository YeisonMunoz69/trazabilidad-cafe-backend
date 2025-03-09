// src/trazabilidad/trazabilidad.controller.ts
import { Controller, Get, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';

@Controller('api/trazabilidad')
export class TrazabilidadController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Get('producto/:idProducto')
  async obtenerTrazabilidadCompleta(@Param('idProducto') idProducto: string) {
    try {
      // Obtenemos los datos del producto
      const distribucionContract =
        this.blockchainService.getDistribucionContract();
      const datosProducto =
        await distribucionContract.obtenerDatosProducto(idProducto);

      // Obtenemos el ID del lote original
      const idLote = datosProducto.idLoteOriginal;

      // Verificamos si el producto está vendido
      const ventaContract = this.blockchainService.getVentaContract();
      const esVendido = await ventaContract.esProductoVendido(idProducto);

      // Construimos el objeto de trazabilidad
      const trazabilidad = {
        producto: {
          id: idProducto,
          datos: {
            idProducto: datosProducto.idProducto,
            idLoteOriginal: datosProducto.idLoteOriginal,
            pesoProducto: datosProducto.pesoProducto.toString(),
            fechaDistribucion: new Date(
              Number(datosProducto.fechaDistribucion) * 1000,
            ).toISOString(),
            distribucionHash: datosProducto.distribucionHash,
          },
          venta: null,
        },
        lote: {
          id: idLote,
          origen: null,
          procesamiento: null,
          consolidacion: null,
          despacho: null,
        },
      };

      // Si el producto está vendido, obtenemos los datos de venta
      if (esVendido) {
        const datosVenta = await ventaContract.obtenerDatosVenta(idProducto);
        trazabilidad.producto.venta = {
          comprador: datosVenta.comprador,
          precioVenta: datosVenta.precioVenta.toString(),
          ubicacionVenta: datosVenta.ubicacionVenta,
          metodoPago: datosVenta.metodoPago,
          fechaVenta: new Date(
            Number(datosVenta.fechaVenta) * 1000,
          ).toISOString(),
          ventaHash: datosVenta.ventaHash,
        };
      }

      // Obtenemos datos de origen (finca)
      const registroContract =
        this.blockchainService.getRegistroFincaContract();
      const datosOrigen = await registroContract.obtenerDatosLote(idLote);
      trazabilidad.lote.origen = {
        idLote: datosOrigen[0],
        nombreProductor: datosOrigen[1],
        ubicacionFinca: datosOrigen[2],
        coordenadasGPS: datosOrigen[3],
        altitud: datosOrigen[4].toString(),
        variedadCafe: datosOrigen[5],
        fechaCosecha: new Date(Number(datosOrigen[6]) * 1000).toISOString(),
        resultadosCata: datosOrigen[7],
        nivelHumedad: datosOrigen[8].toString(),
      };

      // Obtenemos datos de procesamiento
      const procesamientoContract =
        this.blockchainService.getProcesamientoContract();
      const datosProcesamiento =
        await procesamientoContract.obtenerDatosProcesamiento(idLote);
      trazabilidad.lote.procesamiento = {
        tipoBeneficio: datosProcesamiento.tipoBeneficio,
        duracionFermentacion:
          datosProcesamiento.duracionFermentacion.toString(),
        condicionesSecado: datosProcesamiento.condicionesSecado,
        temperaturaTostado: datosProcesamiento.temperaturaTostado.toString(),
        duracionTostado: datosProcesamiento.duracionTostado.toString(),
        certificaciones: datosProcesamiento.certificaciones,
        fechaProcesamiento: new Date(
          Number(datosProcesamiento.fechaProcesamiento) * 1000,
        ).toISOString(),
      };

      // Obtenemos datos de consolidación
      const consolidacionContract =
        this.blockchainService.getConsolidacionContract();
      const datosConsolidacion =
        await consolidacionContract.obtenerDatosConsolidacion(idLote);
      trazabilidad.lote.consolidacion = {
        cantidadTotal: datosConsolidacion.cantidadTotal.toString(),
        documentosDigitales: datosConsolidacion.documentosDigitales,
        calidad: datosConsolidacion.calidad,
        precioFijado: datosConsolidacion.precioFijado.toString(),
        fechaConsolidacion: new Date(
          Number(datosConsolidacion.fechaConsolidacion) * 1000,
        ).toISOString(),
      };

      // Obtenemos datos de despacho
      const despachoContract = this.blockchainService.getDespachoContract();
      const datosDespacho = await despachoContract.obtenerDatosDespacho(idLote);
      trazabilidad.lote.despacho = {
        numeroDocumento: datosDespacho.numeroDocumento,
        fechaDespacho: new Date(
          Number(datosDespacho.fechaDespacho) * 1000,
        ).toISOString(),
        paisDestino: datosDespacho.paisDestino,
        rutaLogistica: datosDespacho.rutaLogistica,
        transportista: datosDespacho.transportista,
        tiempoEstimadoArribo: datosDespacho.tiempoEstimadoArribo.toString(),
      };

      return {
        success: true,
        trazabilidad,
      };
    } catch (error) {
      console.error('Error al obtener trazabilidad completa:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Get('autenticidad/:idProducto')
  async verificarAutenticidad(@Param('idProducto') idProducto: string) {
    try {
      // Verificar existencia del producto
      const distribucionContract =
        this.blockchainService.getDistribucionContract();
      const datosProducto =
        await distribucionContract.obtenerDatosProducto(idProducto);

      const idLote = datosProducto.idLoteOriginal;

      // Verificar que la cadena de hashes sea correcta
      // Obtener el hash de distribución
      const hashDistribucion = datosProducto.distribucionHash;

      // Obtener el hash de despacho desde el contrato
      const despachoContract = this.blockchainService.getDespachoContract();
      const datosDespacho = await despachoContract.obtenerDatosDespacho(idLote);

      // Verificar que el previousStageHash en distribución coincide con el hash de despacho
      if (datosProducto.previousStageHash !== datosDespacho.despachoHash) {
        return {
          success: true,
          esAutentico: false,
          mensaje:
            'Cadena de trazabilidad alterada: El hash de despacho no coincide',
        };
      }

      // Verificar si está vendido
      const ventaContract = this.blockchainService.getVentaContract();
      const esVendido = await ventaContract.esProductoVendido(idProducto);

      // Obtener datos de origen
      const registroContract =
        this.blockchainService.getRegistroFincaContract();
      const datosOrigen = await registroContract.obtenerDatosLote(idLote);

      return {
        success: true,
        esAutentico: true,
        esVendido,
        origen: {
          productor: datosOrigen[1],
          ubicacion: datosOrigen[2],
          variedad: datosOrigen[5],
        },
        mensaje: 'Producto verificado y autenticado en la blockchain',
      };
    } catch (error) {
      console.error('Error al verificar autenticidad:', error);
      return {
        success: false,
        error: error.message,
        mensaje: 'No se pudo verificar la autenticidad del producto',
      };
    }
  }

  @Get('estadisticas')
  async obtenerEstadisticas() {
    try {
      const registroContract =
        this.blockchainService.getRegistroFincaContract();
      const procesamientoContract =
        this.blockchainService.getProcesamientoContract();
      const consolidacionContract =
        this.blockchainService.getConsolidacionContract();
      const despachoContract = this.blockchainService.getDespachoContract();
      const distribucionContract =
        this.blockchainService.getDistribucionContract();
      const ventaContract = this.blockchainService.getVentaContract();

      const totalLotes = (
        await registroContract.totalLotesRegistrados()
      ).toString();
      const lotesProcesados = (
        await procesamientoContract.totalLotesProcesados()
      ).toString();
      const lotesConsolidados = (
        await consolidacionContract.totalLotesConsolidados()
      ).toString();
      const lotesDespachados = (
        await despachoContract.totalLotesDespachados()
      ).toString();
      const productosDistribuidos = (
        await distribucionContract.totalProductosDistribuidos()
      ).toString();
      const productosVendidos = (
        await ventaContract.totalProductosVendidos()
      ).toString();

      // Calcular porcentajes
      const porcentajeProcesados =
        totalLotes !== '0'
          ? ((parseInt(lotesProcesados) * 100) / parseInt(totalLotes)).toFixed(
              2,
            )
          : '0';
      const porcentajeVendidos =
        productosDistribuidos !== '0'
          ? (
              (parseInt(productosVendidos) * 100) /
              parseInt(productosDistribuidos)
            ).toFixed(2)
          : '0';

      return {
        success: true,
        estadisticas: {
          totalLotes,
          lotesProcesados,
          lotesConsolidados,
          lotesDespachados,
          productosDistribuidos,
          productosVendidos,
          porcentajeProcesados: `${porcentajeProcesados}%`,
          porcentajeVendidos: `${porcentajeVendidos}%`,
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
