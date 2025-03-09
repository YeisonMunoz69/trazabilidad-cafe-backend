import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BlockchainModule } from './blockchain/blockchain.module';
import { RegistroFincaController } from './registro-finca/registro-finca.controller';
import { ProcesamientoModule } from './procesamiento/procesamiento.module';
import { ConsolidacionModule } from './consolidacion/consolidacion.module';
import { DespachoModule } from './despacho/despacho.module';
import { DistribucionModule } from './distribucion/distribucion.module';
import { VentaModule } from './venta/venta.module';
import { TrazabilidadController } from './trazabilidad/trazabilidad.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BlockchainModule,
    ProcesamientoModule,
    ConsolidacionModule,
    DespachoModule,
    DistribucionModule,
    VentaModule,
  ],
  controllers: [AppController, RegistroFincaController, TrazabilidadController],
  providers: [AppService],
})
export class AppModule {}
