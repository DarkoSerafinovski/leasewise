import { HttpAdapterHost, NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ConfigService } from '@nestjs/config';
import { setupSwagger } from './config/swagger';
import type { NodeEnv } from './config/env.validation';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  app.enableCors({
    origin: config
      .getOrThrow<string>('CORS_ORIGIN')
      .split(',')
      .map((origin) => origin.trim()),
    credentials: true,
  });
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  const httpAdapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new AllExceptionsFilter(httpAdapterHost));
  // OpenAPI na /api/docs samo u dev-u ili uz SWAGGER_ENABLED=true (Korak 3A).
  setupSwagger(app, {
    NODE_ENV: config.getOrThrow<NodeEnv>('NODE_ENV'),
    SWAGGER_ENABLED: config.get<boolean>('SWAGGER_ENABLED'),
  });
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
