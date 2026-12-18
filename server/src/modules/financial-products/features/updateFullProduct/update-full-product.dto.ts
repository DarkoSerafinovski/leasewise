import { OmitType, PartialType } from '@nestjs/mapped-types';
import {
  CreateFullProductDto,
  ProductConditionsDto,
  ProductEligibilityDto,
  TaxShieldRulesDto,
} from '../createFullProduct/create-full-product.dto';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateConditionsDto extends PartialType(ProductConditionsDto) {}
export class UpdateEligibilityDto extends PartialType(ProductEligibilityDto) {}
export class UpdateTaxRulesDto extends PartialType(TaxShieldRulesDto) {}

export class UpdateFullProductDto extends PartialType(
  OmitType(CreateFullProductDto, [
    'conditions',
    'eligibility',
    'taxRules',
  ] as const),
) {
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateConditionsDto)
  conditions?: UpdateConditionsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateEligibilityDto)
  eligibility?: UpdateEligibilityDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateTaxRulesDto)
  taxRules?: UpdateTaxRulesDto;
}
