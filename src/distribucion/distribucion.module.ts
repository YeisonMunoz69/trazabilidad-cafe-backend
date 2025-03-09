import { Module } from '@nestjs/common';
import { DistribucionController } from './distribucion.controller';
import { BlockchainModule } from '../blockchain/blockchain.module';

@Module({
  imports: [BlockchainModule],
  controllers: [DistribucionController],
})
export class DistribucionModule {}
