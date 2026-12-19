import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ethers } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

// Importar direcciones de contratos
import * as contractAddresses from '../../contract-addresses.json';

@Injectable()
export class BlockchainService implements OnModuleInit {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;

  // Contratos
  private registroFinca: ethers.Contract;
  private procesamiento: ethers.Contract;
  private consolidacion: ethers.Contract;
  private despacho: ethers.Contract;
  private distribucion: ethers.Contract;
  private venta: ethers.Contract;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    // Configurar provider y wallet
    const rpcUrl = this.configService.get<string>('BLOCKCHAIN_RPC_URL');
    const privateKey = this.configService.get<string>('BLOCKCHAIN_PRIVATE_KEY');

    // Ganache puede minar dos operaciones consecutivas dentro de la ventana
    // de caché de ethers. Consultar el nonce actualizado en cada envío.
    this.provider = new ethers.JsonRpcProvider(rpcUrl, undefined, {
      cacheTimeout: -1,
    });
    this.wallet = new ethers.Wallet(privateKey, this.provider);

    console.log(
      'Blockchain service initialized with account:',
      await this.wallet.getAddress(),
    );

    try {
      // Intentar varias rutas posibles para los ABIs
      let abiPath;
      const posiblePaths = [
        path.join(__dirname, '..', '..', 'abis'), // dist/src/blockchain/../../abis
        path.join(process.cwd(), 'abis'), // raíz/abis
        path.join(process.cwd(), 'dist', 'abis'), // raíz/dist/abis
        path.join(__dirname, '..', '..', '..', 'abis'), // otra posibilidad
        path.join(__dirname, 'abis'), // dist/src/blockchain/abis
      ];

      // Encontrar la primera ruta que exista
      for (const possiblePath of posiblePaths) {
        if (fs.existsSync(possiblePath)) {
          abiPath = possiblePath;
          console.log('ABIs encontrados en:', abiPath);
          break;
        }
      }

      if (!abiPath) {
        throw new Error(
          'No se pudo encontrar la carpeta de ABIs. Rutas buscadas: ' +
            posiblePaths.join(', '),
        );
      }

      // Cargar cada ABI
      const RegistroFincaABI = JSON.parse(
        fs.readFileSync(path.join(abiPath, 'RegistroFinca.json'), 'utf8'),
      );
      const ProcesamientoABI = JSON.parse(
        fs.readFileSync(path.join(abiPath, 'Procesamiento.json'), 'utf8'),
      );
      const ConsolidacionABI = JSON.parse(
        fs.readFileSync(path.join(abiPath, 'Consolidacion.json'), 'utf8'),
      );
      const DespachoABI = JSON.parse(
        fs.readFileSync(path.join(abiPath, 'Despacho.json'), 'utf8'),
      );
      const DistribucionABI = JSON.parse(
        fs.readFileSync(path.join(abiPath, 'Distribucion.json'), 'utf8'),
      );
      const VentaABI = JSON.parse(
        fs.readFileSync(path.join(abiPath, 'Venta.json'), 'utf8'),
      );

      console.log('ABIs cargados correctamente');

      // Inicializar contratos
      this.registroFinca = new ethers.Contract(
        contractAddresses.RegistroFinca,
        RegistroFincaABI,
        this.wallet,
      );

      this.procesamiento = new ethers.Contract(
        contractAddresses.Procesamiento,
        ProcesamientoABI,
        this.wallet,
      );

      this.consolidacion = new ethers.Contract(
        contractAddresses.Consolidacion,
        ConsolidacionABI,
        this.wallet,
      );

      this.despacho = new ethers.Contract(
        contractAddresses.Despacho,
        DespachoABI,
        this.wallet,
      );

      this.distribucion = new ethers.Contract(
        contractAddresses.Distribucion,
        DistribucionABI,
        this.wallet,
      );

      this.venta = new ethers.Contract(
        contractAddresses.Venta,
        VentaABI,
        this.wallet,
      );

      console.log('Contratos inicializados correctamente');
    } catch (error) {
      console.error('Error al cargar ABIs o inicializar contratos:', error);
      throw error;
    }
  }

  getRegistroFincaContract() {
    return this.registroFinca;
  }

  getProcesamientoContract() {
    return this.procesamiento;
  }

  getConsolidacionContract() {
    return this.consolidacion;
  }

  getDespachoContract() {
    return this.despacho;
  }

  getDistribucionContract() {
    return this.distribucion;
  }

  getVentaContract() {
    return this.venta;
  }

  // MÉTODOS PARA REGISTROFINCA
  async registrarLote(
    idLote: string,
    nombreProductor: string,
    ubicacionFinca: string,
    coordenadasGPS: string,
    altitud: number,
    variedadCafe: string,
    fechaCosecha: number,
    resultadosCata: string,
    nivelHumedad: number,
  ) {
    try {
      const tx = await this.registroFinca.registrarLote(
        idLote,
        nombreProductor,
        ubicacionFinca,
        coordenadasGPS,
        altitud,
        variedadCafe,
        fechaCosecha,
        resultadosCata,
        nivelHumedad,
      );

      await tx.wait();
      return {
        success: true,
        txHash: tx.hash,
        loteHash: await this.registroFinca.obtenerHashLote(idLote),
      };
    } catch (error) {
      console.error('Error al registrar lote:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async obtenerDatosLote(idLote: string) {
    try {
      const datos = await this.registroFinca.obtenerDatosLote(idLote);
      return {
        success: true,
        datos,
      };
    } catch (error) {
      console.error('Error al obtener datos del lote:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODOS PARA PROCESAMIENTO
  async registrarProcesamiento(
    idLote: string,
    tipoBeneficio: string,
    duracionFermentacion: number,
    condicionesSecado: string,
    temperaturaTostado: number,
    duracionTostado: number,
    certificaciones: string,
    previousStageHash: string,
  ) {
    try {
      // Verificar que el hash previo coincide con el almacenado en RegistroFinca
      const hashReal = await this.registroFinca.obtenerHashLote(idLote);

      if (hashReal !== previousStageHash) {
        return {
          success: false,
          error:
            'Hash inválido: La información del registro puede haber sido alterada',
        };
      }

      const tx = await this.procesamiento.registrarProcesamiento(
        idLote,
        tipoBeneficio,
        duracionFermentacion,
        condicionesSecado,
        temperaturaTostado,
        duracionTostado,
        certificaciones,
        previousStageHash,
      );

      await tx.wait();
      return {
        success: true,
        txHash: tx.hash,
        procesamientoHash:
          await this.procesamiento.obtenerHashProcesamiento(idLote),
      };
    } catch (error) {
      console.error('Error al registrar procesamiento:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODOS PARA CONSOLIDACIÓN
  async registrarConsolidacion(
    idLote: string,
    cantidadTotal: number,
    documentosDigitales: string,
    calidad: string,
    precioFijado: number,
    previousStageHash: string,
  ) {
    try {
      // Verificar que el hash previo coincide con el almacenado en Procesamiento
      const hashReal =
        await this.procesamiento.obtenerHashProcesamiento(idLote);

      if (hashReal !== previousStageHash) {
        return {
          success: false,
          error:
            'Hash inválido: La información del procesamiento puede haber sido alterada',
        };
      }

      const tx = await this.consolidacion.registrarConsolidacion(
        idLote,
        cantidadTotal,
        documentosDigitales,
        calidad,
        precioFijado,
        previousStageHash,
      );

      await tx.wait();
      return {
        success: true,
        txHash: tx.hash,
        consolidacionHash:
          await this.consolidacion.obtenerHashConsolidacion(idLote),
      };
    } catch (error) {
      console.error('Error al registrar consolidación:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODOS PARA DESPACHO
  async registrarDespacho(
    idLote: string,
    numeroDocumento: string,
    fechaDespacho: number,
    paisDestino: string,
    rutaLogistica: string,
    transportista: string,
    tiempoEstimadoArribo: number,
    previousStageHash: string,
  ) {
    try {
      // Verificar que el hash previo coincide con el almacenado en Consolidación
      const hashReal =
        await this.consolidacion.obtenerHashConsolidacion(idLote);

      if (hashReal !== previousStageHash) {
        return {
          success: false,
          error:
            'Hash inválido: La información de la consolidación puede haber sido alterada',
        };
      }

      const tx = await this.despacho.registrarDespacho(
        idLote,
        numeroDocumento,
        fechaDespacho,
        paisDestino,
        rutaLogistica,
        transportista,
        tiempoEstimadoArribo,
        previousStageHash,
      );

      await tx.wait();
      return {
        success: true,
        txHash: tx.hash,
        despachoHash: await this.despacho.obtenerHashDespacho(idLote),
      };
    } catch (error) {
      console.error('Error al registrar despacho:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODOS PARA DISTRIBUCIÓN
  private async validarDespacho(idLote: string, previousStageHash: string) {
    const hash = await this.despacho.obtenerHashDespacho(idLote);
    if (hash !== previousStageHash) {
      throw new Error('El hash no corresponde al despacho de este lote.');
    }
  }

  async iniciarDistribucion(
    idLote: string,
    cantidadTotal: number,
    cantidadProductos: number,
    previousStageHash: string,
  ) {
    try {
      if (
        !Number.isSafeInteger(cantidadProductos) ||
        !Number.isSafeInteger(cantidadTotal) ||
        cantidadProductos < 1 ||
        cantidadTotal < cantidadProductos
      ) {
        throw new Error('Cada producto debe pesar al menos un gramo.');
      }
      await this.validarDespacho(idLote, previousStageHash);
      const tx = await this.distribucion.iniciarDistribucion(
        idLote,
        cantidadTotal,
        cantidadProductos,
        previousStageHash,
      );
      await tx.wait();

      // El contrato crea solo la primera unidad al iniciar la distribución.
      const idsProductos =
        await this.distribucion.obtenerProductosDelLote(idLote);
      const primero = await this.distribucion.obtenerDatosProducto(
        idsProductos[0],
      );
      return {
        success: true,
        txHash: tx.hash,
        idsProductos,
        productos: [
          {
            id: primero.idProducto,
            peso: primero.pesoProducto.toString(),
            hash: primero.distribucionHash,
          },
        ],
        mensaje:
          'Se creó el primer producto. Las demás unidades se registran por separado.',
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async crearProducto(
    idLote: string,
    pesoProducto: number,
    previousStageHash: string,
    indice: number,
  ) {
    try {
      if (
        !Number.isSafeInteger(pesoProducto) ||
        !Number.isSafeInteger(indice) ||
        pesoProducto < 1 ||
        indice < 2
      ) {
        throw new Error(
          'Usa un peso positivo en gramos y un índice a partir de 2.',
        );
      }
      await this.validarDespacho(idLote, previousStageHash);
      const productos = await this.distribucion.obtenerProductosDelLote(idLote);
      if (productos.length === 0) {
        throw new Error('Primero inicia la distribución del lote.');
      }
      const tx = await this.distribucion.crearProducto(
        idLote,
        pesoProducto,
        previousStageHash,
        indice,
      );
      const receipt = await tx.wait();
      const evento = receipt.logs.find(
        (log: ethers.EventLog | ethers.Log) =>
          log instanceof ethers.EventLog && log.eventName === 'ProductoCreado',
      );
      if (!evento) {
        throw new Error('La transacción no informó el producto creado.');
      }
      return {
        success: true,
        txHash: tx.hash,
        idProducto: evento.args.idProducto,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async obtenerProductosDelLote(idLote: string) {
    try {
      const productos =
        await this.getDistribucionContract().obtenerProductosDelLote(idLote);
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

  // MÉTODOS PARA VENTA
  async registrarVenta(
    idProducto: string,
    ubicacionVenta: string,
    metodoPago: string,
    precioVenta: number,
    previousStageHash: string,
  ) {
    try {
      // Verificar que el hash previo coincide con el almacenado en Distribución
      const hashReal =
        await this.distribucion.obtenerHashDistribucion(idProducto);

      if (hashReal !== previousStageHash) {
        return {
          success: false,
          error:
            'Hash inválido: La información de la distribución puede haber sido alterada',
        };
      }

      // Verificar que el producto no haya sido vendido antes
      const esVendido = await this.venta.esProductoVendido(idProducto);
      if (esVendido) {
        return {
          success: false,
          error: 'El producto ya ha sido vendido',
        };
      }

      const tx = await this.venta.registrarVenta(
        idProducto,
        ubicacionVenta,
        metodoPago,
        precioVenta,
        previousStageHash,
      );

      await tx.wait();
      return {
        success: true,
        txHash: tx.hash,
        ventaHash: await this.venta.obtenerHashVenta(idProducto),
      };
    } catch (error) {
      console.error('Error al registrar venta:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async verificarProductoVendido(idProducto: string) {
    try {
      const esVendido = await this.venta.esProductoVendido(idProducto);
      return {
        success: true,
        esVendido,
      };
    } catch (error) {
      console.error('Error al verificar si el producto está vendido:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODO PARA OBTENER TRAZABILIDAD COMPLETA
  async obtenerTrazabilidadCompleta(idProducto: string) {
    try {
      // Verificar si el producto existe
      const datosDistribucion =
        await this.distribucion.obtenerDatosProducto(idProducto);
      const idLote = datosDistribucion.idLoteOriginal;

      // Construir objeto con toda la trazabilidad
      const trazabilidad = {
        producto: {
          id: idProducto,
          datos: datosDistribucion,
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

      // Verificar si está vendido
      const esVendido = await this.venta.esProductoVendido(idProducto);
      if (esVendido) {
        trazabilidad.producto.venta =
          await this.venta.obtenerDatosVenta(idProducto);
      }

      // Obtener datos de origen
      trazabilidad.lote.origen =
        await this.registroFinca.obtenerDatosLote(idLote);

      // Obtener datos de procesamiento
      trazabilidad.lote.procesamiento =
        await this.procesamiento.obtenerDatosProcesamiento(idLote);

      // Obtener datos de consolidación
      trazabilidad.lote.consolidacion =
        await this.consolidacion.obtenerDatosConsolidacion(idLote);

      // Obtener datos de despacho
      trazabilidad.lote.despacho =
        await this.despacho.obtenerDatosDespacho(idLote);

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

  // MÉTODOS ESTADÍSTICOS
  async obtenerEstadisticasGenerales() {
    try {
      const totalLotes = await this.registroFinca.totalLotesRegistrados();
      const lotesProcesados = await this.procesamiento.totalLotesProcesados();
      const lotesConsolidados =
        await this.consolidacion.totalLotesConsolidados();
      const lotesDespachados = await this.despacho.totalLotesDespachados();
      const productosDistribuidos =
        await this.distribucion.totalProductosDistribuidos();
      const productosVendidos = await this.venta.totalProductosVendidos();

      return {
        success: true,
        estadisticas: {
          totalLotes: totalLotes.toString(),
          lotesProcesados: lotesProcesados.toString(),
          lotesConsolidados: lotesConsolidados.toString(),
          lotesDespachados: lotesDespachados.toString(),
          productosDistribuidos: productosDistribuidos.toString(),
          productosVendidos: productosVendidos.toString(),
          porcentajeCompletado:
            totalLotes > 0
              ? ((productosVendidos * 100) / productosDistribuidos).toFixed(2) +
                '%'
              : '0%',
        },
      };
    } catch (error) {
      console.error('Error al obtener estadísticas generales:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODO DE VERIFICACIÓN DE AUTENTICIDAD
  async verificarAutenticidadProducto(idProducto: string) {
    try {
      // Verificar si el producto existe
      const datosProducto =
        await this.distribucion.obtenerDatosProducto(idProducto);

      // Si el producto tiene un ID de lote, es auténtico
      const idLote = datosProducto.idLoteOriginal;
      if (!idLote) {
        return {
          success: true,
          esAutentico: false,
          mensaje: 'Producto no registrado en la blockchain',
        };
      }

      // La comprobación enlaza el producto con su despacho.
      const hashDespacho = datosProducto.previousStageHash;

      // Obtener hash de despacho desde el contrato
      const despachoOriginal = await this.despacho.obtenerDatosDespacho(idLote);

      // Verificar que coincidan los hashes
      if (hashDespacho !== despachoOriginal.despachoHash) {
        return {
          success: true,
          esAutentico: false,
          mensaje: 'La cadena de trazabilidad ha sido alterada (despacho)',
        };
      }

      // Verificar estado de venta
      const esVendido = await this.venta.esProductoVendido(idProducto);

      // Obtener datos del origen
      const datosOrigen = await this.registroFinca.obtenerDatosLote(idLote);

      return {
        success: true,
        esAutentico: true,
        esVendido,
        origen: {
          productor: datosOrigen[1], // nombreProductor
          ubicacion: datosOrigen[2], // ubicacionFinca
          variedad: datosOrigen[5], // variedadCafe
        },
        mensaje: 'Producto verificado con cadena de trazabilidad completa',
      };
    } catch (error) {
      console.error('Error al verificar autenticidad:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // MÉTODO PARA MONITOREO DE SALUD
  async verificarConexion() {
    try {
      const blockNumber = await this.provider.getBlockNumber();
      const network = await this.provider.getNetwork();
      const cuenta = await this.wallet.getAddress();
      const balance = await this.provider.getBalance(cuenta);

      // Verificar que todos los contratos estén accesibles
      await this.registroFinca.totalLotesRegistrados();

      return {
        success: true,
        blockNumber,
        network: {
          name: network.name,
          chainId: network.chainId,
        },
        cuenta,
        balance: ethers.formatEther(balance),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error de conexión blockchain:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
