import { Module } from '@nestjs/common';
import { VentaController } from './venta.controller';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [VentaController],
})
export class VentaModule {}
