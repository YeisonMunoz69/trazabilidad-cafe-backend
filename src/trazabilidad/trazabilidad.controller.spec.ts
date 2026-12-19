import { BlockchainService } from '../blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { TrazabilidadController } from './trazabilidad.controller';

describe('TrazabilidadController', () => {
  let controller: TrazabilidadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: BlockchainService, useValue: {} }],
      controllers: [TrazabilidadController],
    }).compile();

    controller = module.get<TrazabilidadController>(TrazabilidadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
