// src/despacho/despacho.module.ts
import { Module } from '@nestjs/common';
import { DespachoController } from './despacho.controller';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [DespachoController],
})
export class DespachoModule {}
