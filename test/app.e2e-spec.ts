import { BlockchainService } from '../src/blockchain/blockchain.service';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;
  const iniciarDistribucion = jest.fn();
  const obtenerProductosDelLote = jest.fn();
  afterEach(async () => {
    await app.close();
  });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(BlockchainService)
      .useValue({ iniciarDistribucion, obtenerProductosDelLote })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('envía al servicio la cantidad solicitada y devuelve el primer producto', async () => {
    const result = {
      success: true,
      productos: [{ id: 'CAUCA-01-1', peso: '500' }],
    };
    iniciarDistribucion.mockResolvedValueOnce(result);
    await request(app.getHttpServer())
      .post('/distribucion/iniciar')
      .send({
        idLote: 'CAUCA-01',
        cantidadTotal: 1000,
        cantidadProductos: 2,
        previousStageHash: 'despacho',
      })
      .expect(201, result);
    expect(iniciarDistribucion).toHaveBeenCalledWith(
      'CAUCA-01',
      1000,
      2,
      'despacho',
    );
  });

  it.each(['productos', 'lote'])(
    'devuelve una lista de IDs en /distribucion/%s',
    async (ruta) => {
      const result = { success: true, productos: ['CAUCA-01-1', 'CAUCA-01-2'] };
      obtenerProductosDelLote.mockResolvedValueOnce(result);
      await request(app.getHttpServer())
        .get('/distribucion/' + ruta + '/CAUCA-01')
        .expect(200, result);
      expect(obtenerProductosDelLote).toHaveBeenCalledWith('CAUCA-01');
    },
  );
});
