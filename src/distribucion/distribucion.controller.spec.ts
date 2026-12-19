import { BlockchainService } from '../blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DistribucionController } from './distribucion.controller';

describe('DistribucionController', () => {
  let controller: DistribucionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: BlockchainService, useValue: {} }],
      controllers: [DistribucionController],
    }).compile();

    controller = module.get<DistribucionController>(DistribucionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
