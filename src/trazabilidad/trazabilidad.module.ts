import { Module } from '@nestjs/common';
import { TrazabilidadController } from './trazabilidad.controller';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [TrazabilidadController],
})
export class TrazabilidadModule {}
