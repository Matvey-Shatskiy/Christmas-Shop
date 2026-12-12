import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as express from 'express';
import { join } from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { RpcExceptionFilter } from '../../../libs/common/filters/rpc-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Christmas Shop API Gateway')
    .setDescription('Документация для микросервисной архитектуры магазина')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'Christmas Shop API',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      tryItOutEnabled: true,
    },
  });

  app.useGlobalFilters(new RpcExceptionFilter());
  app.enableCors();

  const port = process.env.PORT || 3000;

  app.use(
    '/uploads',
    express.static(join(process.cwd(), 'uploads')),
  );
  
  await app.listen(port);

  console.log(`Gateway is running on: http://localhost:${port}`);
  console.log(`Swagger UI is available on: http://localhost:${port}/api`);
}
bootstrap();