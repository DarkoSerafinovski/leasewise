import { OmitType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { ProductType } from 'src/common/entities/financial-product.entity';
import { ProductConditionsDto } from 'src/modules/financial-products/features/createFullProduct/create-full-product.dto';

/** Marža i rezidualna vrednost ne ulaze u obračun, pa ih partner ne unosi. */
export class PartnerConditionsDto extends OmitType(ProductConditionsDto, [
  'margin',
  'residual_value_pct',
  'processing_fee_pct',
] as const) {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(10)
  @Type(() => Number)
  processing_fee_pct!: number;
}

export class PartnerVehicleRuleDto {
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  min_asset_value?: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  max_asset_value?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(30)
  @Type(() => Number)
  max_asset_age?: number;
}

/** Ono što partner sme da menja. Poreska pravila unosi administrator. */
export class PartnerOfferDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(1)
  @Type(() => Number)
  max_dti_allowed!: number;

  @ValidateNested()
  @Type(() => PartnerConditionsDto)
  conditions!: PartnerConditionsDto;

  @ValidateNested()
  @Type(() => PartnerVehicleRuleDto)
  vehicle!: PartnerVehicleRuleDto;
}

/** Stambeni krediti su sakriveni, pa ih partner ne otvara. */
export const PARTNER_PRODUCT_TYPES = [
  ProductType.FINANCIAL_LEASE,
  ProductType.OPERATING_LEASE,
  ProductType.CASH_LOAN,
] as const;

export class CreatePartnerOfferDto extends PartnerOfferDto {
  @IsIn(PARTNER_PRODUCT_TYPES)
  product_type!: ProductType;
}

export class OfferStatusDto {
  @IsBoolean()
  is_active!: boolean;
}
