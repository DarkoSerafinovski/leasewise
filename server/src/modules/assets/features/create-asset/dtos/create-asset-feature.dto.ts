import { IsNumber, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAssetFeatureDto {
  @IsNotEmpty()
  @IsNumber()
  feature_id!: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  price_impact!: number;
}
