import { BlockchainService } from '../blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ProcesamientoController } from './procesamiento.controller';

describe('ProcesamientoController', () => {
  let controller: ProcesamientoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: BlockchainService, useValue: {} }],
      controllers: [ProcesamientoController],
    }).compile();

    controller = module.get<ProcesamientoController>(ProcesamientoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
