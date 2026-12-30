import 'reflect-metadata';
import { plainToInstance, Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  Min,
  MinLength,
  ValidateIf,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

const MIN_PROD_JWT_SECRET_LENGTH = 32;

/**
 * "true"/"1" -> true, "false"/"0"/"" -> false; ostalo ostaje da ga odbije @IsBoolean.
 * Čita sirovu vrednost (`obj[key]`): `enableImplicitConversion` bi pre toga
 * pretvorio string "false" u `true` (Boolean("false")).
 */
const toBoolean = ({
  obj,
  key,
}: {
  obj: Record<string, unknown>;
  key: string;
}): unknown => {
  const value = obj[key];
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === '1') return true;
    if (v === 'false' || v === '0' || v === '') return false;
  }
  return value;
};

/**
 * Required environment for the backend. The app (and the TypeORM CLI / seeder)
 * refuses to start if any of these are missing or invalid. Never add `|| 'fallback'`
 * defaults for secrets; declare them here instead.
 */
export class EnvironmentVariables {
  @IsOptional()
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  DB_HOST: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number;

  @IsString()
  @IsNotEmpty()
  DB_USERNAME: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DB_DATABASE: string;

  /**
   * TypeORM `synchronize` (Korak 3A). Podrazumevano isključen: šema se menja
   * migracijama. Zabranjen u produkciji.
   */
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'DB_SYNCHRONIZE mora biti true ili false.' })
  DB_SYNCHRONIZE: boolean = false;

  /** Pokretanje migracija koje čekaju pri startu aplikacije (podrazumevano uključeno). */
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'DB_MIGRATIONS_RUN mora biti true ili false.' })
  DB_MIGRATIONS_RUN: boolean = true;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsNotEmpty()
  GROQ_API_KEY: string;

  /** Groq model za objašnjenje simulacije (nije tajna, pa ima podrazumevanu vrednost). */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  GROQ_MODEL: string = 'openai/gpt-oss-120b';

  /** Koristi se kada prvi model otkaže ili potroši svoj dnevni limit. */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  GROQ_FALLBACK_MODEL: string = 'openai/gpt-oss-20b';

  /** Timeout jednog Groq zahteva u ms. */
  @IsOptional()
  @IsInt()
  @Min(1000)
  @Max(300000)
  GROQ_TIMEOUT_MS: number = 30000;

  /** Broj ponovnih pokušaja istog modela; 0 jer se posle greške koristi drugi. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(5)
  GROQ_MAX_RETRIES: number = 0;

  /** AI objašnjenja po korisniku mesečno, posle toga gotov tekst; 0 ih isključuje. */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  AI_EXPLANATIONS_PER_MONTH: number = 5;

  /** Comma-separated list of allowed frontend origins (credentials enabled). */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  CORS_ORIGIN: string = 'http://localhost:3001';

  /**
   * Folder za otpremljene korisničke dokumente (Korak 3B), relativno na radni
   * direktorijum procesa. Nije javno serviran; fajlovi idu kroz
   * `GET /documents/:id/file` uz proveru vlasništva.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  UPLOAD_DIR: string = 'storage/uploads';

  /** Adresa sajta (bez `/` na kraju), za linkove u emailu. */
  @IsOptional()
  @IsUrl({ require_tld: false, require_protocol: true })
  @Matches(/[^/]$/, { message: 'APP_URL ne sme da se završava sa /.' })
  APP_URL: string = 'http://localhost:3001';

  /**
   * SMTP server, npr. `smtps://korisnik:lozinka@smtp.primer.rs`. Kada nije zadat,
   * poruke se čuvaju u `storage/outbox`. Obavezan u produkciji.
   */
  @IsOptional()
  @Matches(/^smtps?:\/\//, {
    message: 'MAIL_URL mora početi sa smtp:// ili smtps://.',
  })
  MAIL_URL?: string;

  /** Pošiljalac, npr. `Leasewise <nalog@primer.rs>`. Obavezan uz MAIL_URL. */
  @ValidateIf((env: EnvironmentVariables) => Boolean(env.MAIL_URL))
  @IsString()
  @IsNotEmpty()
  MAIL_FROM?: string;

  /** Prijava preko Google-a (OAuth klijent, „Web application“). Nije obavezna. */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_ID?: string;

  @ValidateIf((env: EnvironmentVariables) => Boolean(env.GOOGLE_CLIENT_ID))
  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_SECRET?: string;

  /** Ista adresa mora da stoji kod Google-a, pod „Authorized redirect URIs“. */
  @IsOptional()
  @IsUrl({ require_tld: false, require_protocol: true })
  GOOGLE_CALLBACK_URL: string = 'http://localhost:3000/auth/google/callback';

  /** EURIBOR sa ECB-a i provera praćenih finansiranja, na svakih 6 sati. */
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'MONITORING_ENABLED mora biti true ili false.' })
  MONITORING_ENABLED: boolean = true;

  /**
   * OpenAPI/Swagger UI na `/api/docs` (Korak 3A). Kada nije zadato, uključen je
   * samo u development okruženju.
   */
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: 'SWAGGER_ENABLED mora biti true ili false.' })
  SWAGGER_ENABLED?: boolean;
}

class ProductionSecrets {
  @MinLength(MIN_PROD_JWT_SECRET_LENGTH, {
    message: `JWT_SECRET must be at least ${MIN_PROD_JWT_SECRET_LENGTH} characters in production`,
  })
  JWT_SECRET: string;

  @IsNotEmpty({ message: 'MAIL_URL is required in production' })
  MAIL_URL: string;

  // Podrazumevana adresa je localhost, pa linkovi iz emaila ne bi radili.
  @IsNotEmpty({ message: 'APP_URL is required in production' })
  APP_URL: string;

  GOOGLE_CLIENT_ID?: string;

  @ValidateIf((env: ProductionSecrets) => Boolean(env.GOOGLE_CLIENT_ID))
  @IsNotEmpty({
    message: 'GOOGLE_CALLBACK_URL is required in production with Google login',
  })
  GOOGLE_CALLBACK_URL?: string;
}

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validated, { skipMissingProperties: false });

  const extraMessages: string[] = [];
  if (validated.NODE_ENV === NodeEnv.Production && validated.DB_SYNCHRONIZE) {
    extraMessages.push(
      'DB_SYNCHRONIZE=true is not allowed in production (use migrations)',
    );
  }

  if (validated.NODE_ENV === NodeEnv.Production) {
    errors.push(
      ...validateSync(
        plainToInstance(ProductionSecrets, {
          JWT_SECRET: validated.JWT_SECRET,
          MAIL_URL: validated.MAIL_URL,
          APP_URL: config.APP_URL,
          GOOGLE_CLIENT_ID: validated.GOOGLE_CLIENT_ID,
          GOOGLE_CALLBACK_URL: config.GOOGLE_CALLBACK_URL,
        }),
      ),
    );
  }

  if (errors.length > 0 || extraMessages.length > 0) {
    const details = [
      ...errors.flatMap((e) => Object.values(e.constraints ?? {})),
      ...extraMessages,
    ]
      .map((msg) => `  - ${msg}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  return validated;
}
