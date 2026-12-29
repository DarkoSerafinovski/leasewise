import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
} from '@nestjs/swagger';
import { AUTH_COOKIE_NAME } from '../modules/auth/auth-cookie';
import { NodeEnv, type EnvironmentVariables } from './env.validation';

/**
 * OpenAPI dokumentacija (Korak 3A).
 * - UI: `/api/docs`, JSON: `/api/docs-json`.
 * - Podrazumevano uključena samo u development okruženju; drugde samo uz
 *   `SWAGGER_ENABLED=true`. Spec otkriva sve rute, pa nije javna u produkciji.
 * - Rute služi Express direktno (ne Nest kontroler), pa ih globalni guardovi ne
 *   pokrivaju; zato je dostupnost određena samo env zastavicom.
 * - DTO šeme generiše `@nestjs/swagger` CLI plugin (nest-cli.json) iz
 *   class-validator dekoratora i komentara, bez ručnih @ApiProperty.
 */
export const SWAGGER_PATH = 'api/docs';
export const SWAGGER_JSON_PATH = 'api/docs-json';

export function isSwaggerEnabled(
  env: Pick<EnvironmentVariables, 'NODE_ENV' | 'SWAGGER_ENABLED'>,
): boolean {
  return env.SWAGGER_ENABLED ?? env.NODE_ENV === NodeEnv.Development;
}

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('LeaseWise API')
    .setDescription(
      'Simulacije finansiranja imovine (lizing/kredit, self-funding), TCO, podobnost proizvoda, credit score i AI izveštaji. ' +
        'Autentifikacija: httpOnly cookie `token` koji postavlja POST /auth/login.',
    )
    .setVersion('1.0')
    .addCookieAuth(AUTH_COOKIE_NAME, {
      type: 'apiKey',
      in: 'cookie',
      name: AUTH_COOKIE_NAME,
    })
    .addSecurityRequirements('cookie')
    .build();
  return SwaggerModule.createDocument(app, config);
}

/** Postavlja Swagger UI i JSON ako je uključen; vraća da li je postavljen. */
export function setupSwagger(
  app: INestApplication,
  env: Pick<EnvironmentVariables, 'NODE_ENV' | 'SWAGGER_ENABLED'>,
): boolean {
  if (!isSwaggerEnabled(env)) return false;
  SwaggerModule.setup(SWAGGER_PATH, app, () => buildOpenApiDocument(app), {
    jsonDocumentUrl: SWAGGER_JSON_PATH,
    swaggerOptions: { withCredentials: true },
  });
  return true;
}
