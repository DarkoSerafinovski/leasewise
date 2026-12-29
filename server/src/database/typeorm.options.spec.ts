import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { getMetadataArgsStorage, type MigrationInterface } from 'typeorm';
import { importClassesFromDirectories } from 'typeorm/util/DirectoryExportedClassesLoader';
import { SimulationResult } from 'src/common/entities/simulation-results.entity';
import {
  buildDataSourceOptions,
  ENTITIES_GLOB,
  MIGRATIONS_GLOB,
  type DatabaseEnv,
} from './typeorm.options';

const env: DatabaseEnv = {
  DB_HOST: 'localhost',
  DB_PORT: 5432,
  DB_USERNAME: 'postgres',
  DB_PASSWORD: 'secret',
  DB_DATABASE: 'leasewise',
  DB_SYNCHRONIZE: false,
};

const silentLogger = {
  log: () => undefined,
  logQuery: () => undefined,
  logQueryError: () => undefined,
  logQuerySlow: () => undefined,
  logSchemaBuild: () => undefined,
  logMigration: () => undefined,
};

type MigrationClass = new () => MigrationInterface;

describe('buildDataSourceOptions', () => {
  it('koristi glob za entitete i migracije i ne uključuje synchronize podrazumevano', () => {
    const options = buildDataSourceOptions(env);
    expect(options.entities).toEqual([ENTITIES_GLOB]);
    expect(options.migrations).toEqual([MIGRATIONS_GLOB]);
    expect(options.migrationsTableName).toBe('migrations');
    expect(options.synchronize).toBe(false);
    expect(
      buildDataSourceOptions({ ...env, DB_SYNCHRONIZE: true }).synchronize,
    ).toBe(true);
  });
});

describe('entiteti (glob)', () => {
  let loaded: unknown[] = [];
  beforeAll(async () => {
    loaded = await importClassesFromDirectories(silentLogger, [ENTITIES_GLOB]);
  });

  it('učitava sve @Entity klase iz common/entities, uključujući SimulationResult', () => {
    expect(loaded).toContain(SimulationResult);

    const entityTargets = new Set<unknown>(
      getMetadataArgsStorage()
        .tables.filter((t) => t.type === 'regular')
        .map((t) => t.target),
    );
    const loadedEntities = loaded.filter((c) => entityTargets.has(c));

    // Svaki fajl sa @Entity( (i onaj koji se ne zove *.entity.ts) mora biti pokriven.
    const dir = join(__dirname, '..', 'common', 'entities');
    const filesWithEntity = readdirSync(dir).filter((f) =>
      readFileSync(join(dir, f), 'utf8').includes('@Entity('),
    );
    expect(filesWithEntity).toContain('asset-feature-entity.ts');
    expect(loadedEntities).toHaveLength(filesWithEntity.length);
  });
});

describe('migracije (glob)', () => {
  let migrations: MigrationInterface[] = [];
  beforeAll(async () => {
    const classes = (await importClassesFromDirectories(silentLogger, [
      MIGRATIONS_GLOB,
    ])) as unknown as MigrationClass[];
    migrations = classes.map((C) => new C());
  });
  const dir = join(__dirname, 'migrations');
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts'));

  it('učitava svaku migraciju iz foldera', () => {
    expect(migrations).toHaveLength(files.length);
    expect(files.length).toBeGreaterThanOrEqual(7);
  });

  it('imena (ključ u tabeli "migrations") su jedinstvena i završavaju se timestamp-om iz naziva fajla', () => {
    const names = migrations.map((m) => m.name ?? '');
    expect(new Set(names).size).toBe(names.length);

    const fileTimestamps = files.map((f) => f.split('-')[0]).sort();
    const nameTimestamps = names.map((n) => /(\d{13})$/.exec(n)?.[1]).sort();
    expect(nameTimestamps).toEqual(fileTimestamps);
    expect(new Set(fileTimestamps).size).toBe(fileTimestamps.length);
  });

  it('bazna šema je prva, a istorija starih migracija je sačuvana', () => {
    const sorted = [...files].sort();
    expect(sorted[0]).toBe('1784216000000-InitialSchema.ts');
    const names = migrations.map((m) => m.name);
    // Druga stara migracija je preimenovana (fajl/klasa), ali je ključ isti.
    expect(names).toEqual(
      expect.arrayContaining([
        'AddUniqueToCategoryName1784216064580',
        'AddUniqueToCategoryName1784216202102',
      ]),
    );
    expect(files).toContain('1784216202102-AddUniqueToFeatureName.ts');
  });

  it('bazna šema se preskače nad postojećom bazom (synchronize), ostale migracije su idempotentne', () => {
    const baseline = readFileSync(
      join(dir, '1784216000000-InitialSchema.ts'),
      'utf8',
    );
    expect(baseline).toContain("hasTable('users')");
    for (const f of files.filter((x) => !x.includes('InitialSchema'))) {
      const sql = readFileSync(join(dir, f), 'utf8');
      const adds = (sql.match(/ADD (COLUMN|CONSTRAINT)|CREATE INDEX/g) ?? [])
        .length;
      const guarded = (sql.match(/IF NOT EXISTS/g) ?? []).length;
      expect({ file: f, ok: guarded >= adds }).toEqual({ file: f, ok: true });
    }
  });
});
