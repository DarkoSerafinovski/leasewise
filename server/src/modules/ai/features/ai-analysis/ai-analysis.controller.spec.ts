import {
  type CanActivate,
  type ExecutionContext,
  type INestApplication,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import type { App } from 'supertest/types';
import {
  AI_ANALYSIS_MAX_BODY_CHARS,
  AI_ANALYSIS_RATE_LIMIT,
  AiAnalysisController,
} from './ai-analysis.controller';
import { AiAnalysisHandler } from './ai-analysis.service';

/** Zamena za globalni JwtAuthGuard: korisnik iz zaglavlja `x-user`. */
class FakeAuthGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx
      .switchToHttp()
      .getRequest<{ headers: Record<string, string>; user?: unknown }>();
    req.user = { userId: req.headers['x-user'] ?? 'admin-1', role: 'admin' };
    return true;
  }
}

describe('POST /simulations/ai-analysis (rate limit)', () => {
  let app: INestApplication<App>;
  const handler = { execute: jest.fn().mockResolvedValue('# Analiza') };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ limit: 1000, ttl: 60_000 }])],
      controllers: [AiAnalysisController],
      providers: [
        { provide: AiAnalysisHandler, useValue: handler },
        { provide: APP_GUARD, useClass: FakeAuthGuard },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => app.close());

  it(`dozvoljava ${AI_ANALYSIS_RATE_LIMIT.limit} poziva u minutu po korisniku, zatim 429`, async () => {
    const post = (user: string) =>
      request(app.getHttpServer())
        .post('/simulations/ai-analysis')
        .set('x-user', user)
        .send({ assetPrice: 10000 });

    for (let i = 0; i < AI_ANALYSIS_RATE_LIMIT.limit; i++) {
      await post('admin-1').expect(201);
    }
    const limited = await post('admin-1').expect(429);
    expect(JSON.stringify(limited.body)).toContain('Previše zahteva');
    // Limit je po korisniku, ne globalan.
    await post('admin-2').expect(201);
  });

  it('odbija prevelik JSON pre poziva LLM-a', async () => {
    handler.execute.mockClear();
    await request(app.getHttpServer())
      .post('/simulations/ai-analysis')
      .send({ blob: 'x'.repeat(AI_ANALYSIS_MAX_BODY_CHARS) })
      .expect(400);
    expect(handler.execute).not.toHaveBeenCalled();
  });
});
