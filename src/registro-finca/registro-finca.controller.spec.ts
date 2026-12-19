import { BlockchainService } from '../blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { RegistroFincaController } from './registro-finca.controller';

describe('RegistroFincaController', () => {
  let controller: RegistroFincaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: BlockchainService, useValue: {} }],
      controllers: [RegistroFincaController],
    }).compile();

    controller = module.get<RegistroFincaController>(RegistroFincaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
