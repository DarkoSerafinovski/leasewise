import {
  Body,
  Controller,
  Get,
  Post,
  type INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ApiProperty } from '@nestjs/swagger';
import request from 'supertest';
import type { App } from 'supertest/types';
import { NodeEnv } from './env.validation';
import {
  buildOpenApiDocument,
  isSwaggerEnabled,
  setupSwagger,
  SWAGGER_JSON_PATH,
} from './swagger';

class PingDto {
  // U aplikaciji šeme pravi CLI plugin; ts-jest ga ne pokreće, pa je ovde ručno.
  @ApiProperty()
  message!: string;
}

@Controller('ping')
class PingController {
  @Get()
  ping() {
    return { ok: true };
  }

  @Post()
  echo(@Body() dto: PingDto) {
    return dto;
  }
}

async function createApp(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    controllers: [PingController],
  }).compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  return app;
}

describe('isSwaggerEnabled', () => {
  it('podrazumevano: uključen samo u development okruženju', () => {
    expect(isSwaggerEnabled({ NODE_ENV: NodeEnv.Development })).toBe(true);
    expect(isSwaggerEnabled({ NODE_ENV: NodeEnv.Production })).toBe(false);
    expect(isSwaggerEnabled({ NODE_ENV: NodeEnv.Test })).toBe(false);
  });

  it('SWAGGER_ENABLED eksplicitno nadjačava podrazumevanu vrednost', () => {
    expect(
      isSwaggerEnabled({ NODE_ENV: NodeEnv.Production, SWAGGER_ENABLED: true }),
    ).toBe(true);
    expect(
      isSwaggerEnabled({
        NODE_ENV: NodeEnv.Development,
        SWAGGER_ENABLED: false,
      }),
    ).toBe(false);
  });
});

describe('OpenAPI dokument', () => {
  let app: INestApplication<App>;

  afterEach(async () => {
    await app?.close();
  });

  it('sadrži rute, DTO šemu i cookie autentifikaciju (`token`)', async () => {
    app = await createApp();
    await app.init();
    const doc = buildOpenApiDocument(app);

    expect(doc.openapi).toMatch(/^3\./);
    expect(doc.info.title).toBe('LeaseWise API');
    expect(Object.keys(doc.paths)).toContain('/ping');
    expect(doc.components?.schemas).toHaveProperty('PingDto');
    expect(doc.components?.securitySchemes?.cookie).toEqual(
      expect.objectContaining({ type: 'apiKey', in: 'cookie', name: 'token' }),
    );
    expect(doc.security).toEqual([{ cookie: [] }]);
  });

  it('kada je uključen, JSON spec je dostupan na /api/docs-json', async () => {
    app = await createApp();
    expect(setupSwagger(app, { NODE_ENV: NodeEnv.Development })).toBe(true);
    await app.init();

    const res = await request(app.getHttpServer())
      .get(`/${SWAGGER_JSON_PATH}`)
      .expect(200);
    expect((res.body as { info: { title: string } }).info.title).toBe(
      'LeaseWise API',
    );
  });

  it('kada je isključen (produkcija), spec nije izložen', async () => {
    app = await createApp();
    expect(setupSwagger(app, { NODE_ENV: NodeEnv.Production })).toBe(false);
    await app.init();

    await request(app.getHttpServer()).get(`/${SWAGGER_JSON_PATH}`).expect(404);
    await request(app.getHttpServer()).get('/api/docs').expect(404);
  });
});
