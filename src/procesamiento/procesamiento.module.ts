// src/procesamiento/procesamiento.module.ts
import { Module } from '@nestjs/common';
import { ProcesamientoController } from './procesamiento.controller';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [ProcesamientoController],
})
export class ProcesamientoModule {}
