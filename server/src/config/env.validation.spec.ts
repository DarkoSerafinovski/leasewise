import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { validateEnv } from './env.validation';

const validEnv = {
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_USERNAME: 'postgres',
  DB_PASSWORD: 'secret',
  DB_DATABASE: 'leasewise',
  JWT_SECRET: 'dev-secret',
  GROQ_API_KEY: 'test-key',
};

const mail = {
  MAIL_URL: 'smtps://u:p@smtp.primer.rs',
  MAIL_FROM: 'Leasewise <nalog@primer.rs>',
  APP_URL: 'https://primer.rs',
};

describe('validateEnv', () => {
  it('accepts a complete config and converts numeric values', () => {
    const env = validateEnv(validEnv);
    expect(env.DB_PORT).toBe(5432);
    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe('development');
  });

  it.each(['JWT_SECRET', 'DB_PASSWORD', 'DB_HOST', 'GROQ_API_KEY'])(
    'fails when %s is missing',
    (key) => {
      const env: Record<string, unknown> = { ...validEnv };
      delete env[key];
      expect(() => validateEnv(env)).toThrow(/Invalid environment/);
    },
  );

  it('fails when JWT_SECRET is empty', () => {
    expect(() => validateEnv({ ...validEnv, JWT_SECRET: '' })).toThrow(
      /JWT_SECRET/,
    );
  });

  it('requires a long JWT_SECRET in production', () => {
    expect(() => validateEnv({ ...validEnv, NODE_ENV: 'production' })).toThrow(
      /at least 32 characters/,
    );
    expect(() =>
      validateEnv({
        ...validEnv,
        NODE_ENV: 'production',
        JWT_SECRET: 'x'.repeat(32),
        ...mail,
      }),
    ).not.toThrow();
  });

  it('requires real mail settings in production', () => {
    const production = {
      ...validEnv,
      ...mail,
      NODE_ENV: 'production',
      JWT_SECRET: 'x'.repeat(32),
    };
    for (const key of ['MAIL_URL', 'APP_URL'] as const) {
      expect(() => validateEnv({ ...production, [key]: undefined })).toThrow(
        key,
      );
    }
  });

  it('needs a sender only together with a mail server', () => {
    expect(() => validateEnv(validEnv)).not.toThrow();
    expect(() => validateEnv({ ...validEnv, MAIL_URL: mail.MAIL_URL })).toThrow(
      /MAIL_FROM/,
    );
    expect(() => validateEnv({ ...validEnv, ...mail })).not.toThrow();
  });

  it('rejects an app address that would break links', () => {
    for (const APP_URL of ['localhost:3001', 'https://primer.rs/']) {
      expect(() => validateEnv({ ...validEnv, APP_URL })).toThrow(/APP_URL/);
    }
  });
});

describe('ConfigModule + validateEnv', () => {
  const saved = { ...process.env };

  afterEach(() => {
    process.env = { ...saved };
  });

  const configFor = async (extra: Record<string, string> = {}) => {
    process.env = { ...validEnv, ...extra };
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, validate: validateEnv }),
      ],
    }).compile();
    return moduleRef.get(ConfigService);
  };

  it('exposes the CORS_ORIGIN default through ConfigService', async () => {
    const config = await configFor();
    expect(config.getOrThrow<string>('CORS_ORIGIN')).toBe(
      'http://localhost:3001',
    );
  });

  it('reads CORS_ORIGIN from the environment', async () => {
    const config = await configFor({
      CORS_ORIGIN: 'https://app.leasewise.rs,https://admin.leasewise.rs',
    });
    expect(config.getOrThrow<string>('CORS_ORIGIN')).toBe(
      'https://app.leasewise.rs,https://admin.leasewise.rs',
    );
  });
});

describe('validateEnv: baza i Swagger (Korak 3A)', () => {
  const base = {
    DB_HOST: 'localhost',
    DB_PORT: '5432',
    DB_USERNAME: 'postgres',
    DB_PASSWORD: 'secret',
    DB_DATABASE: 'leasewise',
    JWT_SECRET: 'x'.repeat(40),
    GROQ_API_KEY: 'gsk_test',
  };

  it('podrazumevano: synchronize isključen, migracije pri startu uključene, Swagger nije zadat', () => {
    const env = validateEnv(base);
    expect(env.DB_SYNCHRONIZE).toBe(false);
    expect(env.DB_MIGRATIONS_RUN).toBe(true);
    expect(env.SWAGGER_ENABLED).toBeUndefined();
  });

  it('string vrednosti iz .env se ispravno pretvaraju u boolean ("false" nije true)', () => {
    const env = validateEnv({
      ...base,
      DB_SYNCHRONIZE: 'true',
      DB_MIGRATIONS_RUN: 'false',
      SWAGGER_ENABLED: '0',
    });
    expect(env.DB_SYNCHRONIZE).toBe(true);
    expect(env.DB_MIGRATIONS_RUN).toBe(false);
    expect(env.SWAGGER_ENABLED).toBe(false);
  });

  it('odbija neispravnu boolean vrednost', () => {
    expect(() => validateEnv({ ...base, DB_SYNCHRONIZE: 'možda' })).toThrow(
      /DB_SYNCHRONIZE/,
    );
  });

  it('zabranjuje DB_SYNCHRONIZE=true u produkciji', () => {
    expect(() =>
      validateEnv({ ...base, NODE_ENV: 'production', DB_SYNCHRONIZE: 'true' }),
    ).toThrow(/DB_SYNCHRONIZE=true is not allowed in production/);
    expect(() =>
      validateEnv({
        ...base,
        ...mail,
        NODE_ENV: 'production',
        DB_SYNCHRONIZE: 'false',
      }),
    ).not.toThrow();
  });
});
