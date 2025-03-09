import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BigIntSerializerInterceptor } from './common/interceptors/bigint-serializer.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Primero configurar CORS - antes de cualquier otra configuración
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      // Puedes añadir más orígenes si es necesario
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: 'Origin,X-Requested-With,Content-Type,Accept,Authorization',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // Luego otras configuraciones
  app.useGlobalInterceptors(new BigIntSerializerInterceptor());

  // Iniciar el servidor
  await app.listen(3010);

  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
