import { Module } from '@nestjs/common';
import { ConsolidacionController } from './consolidacion.controller';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [ConsolidacionController],
})
export class ConsolidacionModule {}
