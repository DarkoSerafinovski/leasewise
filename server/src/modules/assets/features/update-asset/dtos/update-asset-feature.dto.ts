import { IsNotEmpty, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAssetFeatureDto {
  @IsNotEmpty()
  @IsNumber()
  feature_id!: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  price_impact!: number;
}
