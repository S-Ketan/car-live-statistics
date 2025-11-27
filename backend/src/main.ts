import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  if (process.env.SWAGGER) {
    Logger.log(`starting with swagger on localhost:${process.env.PORT}/swagger`)
    const config = new DocumentBuilder()
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, documentFactory);
  }
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
