import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { BlockchainService } from './blockchain.service';

describe('BlockchainService', () => {
  let service: BlockchainService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BlockchainService, { provide: ConfigService, useValue: {} }],
    }).compile();

    service = module.get<BlockchainService>(BlockchainService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('rechaza un reparto sin peso suficiente antes de enviar la transacción', async () => {
    const result = await service.iniciarDistribucion('CAUCA-01', 1, 2, '');
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/gramo/);
  });

  it('reserva el índice uno para el producto inicial', async () => {
    const result = await service.crearProducto('CAUCA-01', 500, '', 1);
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/índice/);
  });
});
