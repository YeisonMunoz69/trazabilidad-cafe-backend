import { BlockchainService } from '../blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ConsolidacionController } from './consolidacion.controller';

describe('ConsolidacionController', () => {
  let controller: ConsolidacionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: BlockchainService, useValue: {} }],
      controllers: [ConsolidacionController],
    }).compile();

    controller = module.get<ConsolidacionController>(ConsolidacionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
