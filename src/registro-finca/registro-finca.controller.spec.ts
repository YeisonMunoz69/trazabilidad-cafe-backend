import { Test, TestingModule } from '@nestjs/testing';
import { RegistroFincaController } from './registro-finca.controller';

describe('RegistroFincaController', () => {
  let controller: RegistroFincaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RegistroFincaController],
    }).compile();

    controller = module.get<RegistroFincaController>(RegistroFincaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
