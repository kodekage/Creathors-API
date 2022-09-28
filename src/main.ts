import { ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { middleware } from 'express-ctx';
import { AppModule } from './modules/app.module';
import { corsConfig } from './configs/cors';

async function bootstrap() {
  const cors: boolean | CorsOptions =
    process.env.NODE_ENV !== 'production' ? true : corsConfig;

  const app = await NestFactory.create(AppModule, { cors });

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '2',
  });

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Creathor API Documentation')
      .setDescription('The Creathor swagger API documentation')
      .setVersion('2.0')
      .addBearerAuth({ type: 'http' })
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);
  }

  app.use(middleware);
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
