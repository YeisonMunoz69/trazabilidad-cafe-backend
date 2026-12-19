import { BlockchainService } from '../blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { DespachoController } from './despacho.controller';

describe('DespachoController', () => {
  let controller: DespachoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [{ provide: BlockchainService, useValue: {} }],
      controllers: [DespachoController],
    }).compile();

    controller = module.get<DespachoController>(DespachoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
