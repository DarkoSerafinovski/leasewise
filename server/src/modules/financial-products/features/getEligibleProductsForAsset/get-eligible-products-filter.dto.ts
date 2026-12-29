import {
  IsOptional,
  IsString,
  IsNumber,
  IsUUID,
  IsEnum,
  IsInt,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ProductType } from '../../../../common/entities/financial-product.entity';

export class GetEligibleProductsFilterDto {
  @IsOptional()
  @IsEnum(ProductType)
  productType?: ProductType;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsUUID()
  providerId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDownPaymentPct?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxTenureMonths?: number;

  // --- Personalizacija (Korak 2A): procena rate i DTI-ja za prijavljenog korisnika ---

  /** Pretpostavljeno učešće u % (podrazumevano: minimum proizvoda). */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Učešće ne može biti manje od 0%.' })
  @Max(100, { message: 'Učešće ne može biti veće od 100%.' })
  downPaymentPct?: number;

  /** Pretpostavljeni rok u mesecima (podrazumevano: maksimum proizvoda). */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Rok otplate mora biti ceo broj meseci.' })
  @Min(1, { message: 'Rok otplate mora biti najmanje 1 mesec.' })
  tenureMonths?: number;

  /** Samo proizvodi čija procenjena rata ne prelazi DTI limit proizvoda. */
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  onlyAffordable?: boolean;
}
