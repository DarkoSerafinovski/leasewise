import { join } from 'path';
import type { DataSourceOptions } from 'typeorm';
import type { EnvironmentVariables } from '../config/env.validation';

/**
 * Zajednička TypeORM konfiguracija (Korak 3A) za aplikaciju (AppModule) i
 * CLI/seed (`src/data-source.ts`), da migracije i entiteti budu isti svuda.
 *
 * Ekstenzija se bira po tome da li se kod izvršava iz `src` (ts-node: CLI, seed)
 * ili iz `dist` (nest build): u `dist` glob `*.js` ne hvata `.d.ts` ni `.js.map`.
 */
const ext = __filename.endsWith('.ts') ? 'ts' : 'js';

/** Svi fajlovi iz `common/entities` (nisu svi `*.entity.ts`, npr. `asset-feature-entity.ts`). */
export const ENTITIES_GLOB = join(
  __dirname,
  '..',
  'common',
  'entities',
  `*.${ext}`,
);
export const MIGRATIONS_GLOB = join(__dirname, 'migrations', `*.${ext}`);

export type DatabaseEnv = Pick<
  EnvironmentVariables,
  | 'DB_HOST'
  | 'DB_PORT'
  | 'DB_USERNAME'
  | 'DB_PASSWORD'
  | 'DB_DATABASE'
  | 'DB_SYNCHRONIZE'
>;

export function buildDataSourceOptions(env: DatabaseEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_DATABASE,
    entities: [ENTITIES_GLOB],
    migrations: [MIGRATIONS_GLOB],
    migrationsTableName: 'migrations',
    // Šema se menja migracijama. `synchronize` je dozvoljen samo eksplicitno
    // (DB_SYNCHRONIZE=true), i nikad u produkciji (vidi env.validation.ts).
    synchronize: env.DB_SYNCHRONIZE,
  };
}
